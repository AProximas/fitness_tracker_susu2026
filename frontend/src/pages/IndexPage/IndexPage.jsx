import "../../components/SelectTable/styles.css";
import "./styles.css";

import { useCallback, useEffect, useState } from "react";

import Button from "../../components/Button/Button.jsx";
import Card from "../../components/Card/Card.jsx";
import DailyTrack from "../../components/DailyTrack/DailyTrack.jsx";
import MeasureForm from "../../components/MeasureForm/MeasureForm.jsx";
import Modal from "../../components/Modal/Modal.jsx";
import PageLayout from "../../components/PageLayout/PageLayout.jsx";
import PulseChart from "../../components/PulseChart/PulseChart.jsx";
import UserTask from "../../components/UserTask/UserTask.jsx";
import { addMeasure, getMeasures, validateMeasureData } from "../../utils/api/measures.js";
import MeasureFilters from "./MeasureFilters.jsx";

const pageSizes = [10, 20, 50];

const columns = [
  { key: "measured_at", title: "Время измерения" },
  { key: "pulse", title: "Пульс" },
];

const IndexPage = () => {
  const [page, setPage] = useState(1);
  const [amount, setAmount] = useState(pageSizes[0]);
  const [sort, setSort] = useState({ field: "id", direction: "asc" });
  const [filters, setFilters] = useState({});
  const [measureList, setMeasureList] = useState({ items: [], total: 0 });
  const [currentMeasureId, setCurrentMeasureId] = useState(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newMeasure, setNewMeasure] = useState({});
  const [addErrors, setAddErrors] = useState({});
  const [addError, setAddError] = useState("");
  const [date, setDate] = useState(() => new Date());

  const openAddDialog = () => {
    setNewMeasure({});
    setAddErrors({});
    setAddError("");
    setIsAddOpen(true);
  };

  const closeAddDialog = () => setIsAddOpen(false);

  const changeNewMeasure = (key, value) => {
    setNewMeasure((prev) => ({ ...prev, [key]: value }));
  };

  const saveNewMeasure = () => {
    const validation = validateMeasureData(newMeasure);

    if (Object.keys(validation).length) {
      setAddErrors(validation);
      return;
    }

    setAddErrors({});
    setAddError("");
    addMeasure(newMeasure)
      .then(() => {
        closeAddDialog();
        updateMeasureList();
      })
      .catch((e) => setAddError(e.message));
  };

  const updateMeasureList = useCallback(() => {
    getMeasures({ page, amount, sort, filters }).then((data) => {
      setMeasureList(data);
      setCurrentMeasureId((prev) => (data.items.some((s) => s.id === prev) ? prev : (data.items[0]?.id ?? null)));
    });
  }, [page, amount, sort, filters]);

  useEffect(() => {
    void updateMeasureList();
  }, [updateMeasureList]);

  const pages = Math.max(1, Math.ceil(measureList.total / amount));
  const pageNumbers = Array.from({ length: pages }, (_, i) => i + 1);

  const toggleSort = (field) => {
    setSort((prev) => ({ field, direction: prev.field === field && prev.direction === "asc" ? "desc" : "asc" }));
    setPage(1);
  };

  const shiftDate = (delta) => {
    setDate((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() + delta);
      return d;
    });
  };

  return (
    <>
      <PageLayout title="Фитнес-трекер">
        <div className="main-table">
          <Card>
            <div className="table-title">
              <h3>Ваши измерения</h3>
              <Button type="secondary" onClick={openAddDialog}>
                +
              </Button>
            </div>
            <MeasureFilters
              onApply={(newFilters) => {
                setFilters(newFilters);
                setPage(1);
              }}
            />
            <table className="item-table">
              <thead>
                <tr>
                  {columns.map((col) => (
                    <th key={col.key} className="sortable" onClick={() => toggleSort(col.key)}>
                      {col.title} {sort.field === col.key && (sort.direction === "asc" ? "↑" : "↓")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {measureList.items.map((st) => (
                  <tr
                    key={st.id}
                    onClick={() => setCurrentMeasureId(st.id)}
                    className={st.id === currentMeasureId ? "selected" : ""}
                  >
                    <td>{new Date(st.measured_at).toLocaleString("ru-RU")}</td>
                    <td>{st.pulse}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="table-footer">
              <select
                value={amount}
                onChange={(e) => {
                  setAmount(Number(e.target.value));
                  setPage(1);
                }}
              >
                {pageSizes.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
              <Button type="secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>
                ‹
              </Button>
              {pageNumbers.map((n) => (
                <Button key={n} type={n === page ? "primary" : "secondary"} onClick={() => setPage(n)}>
                  {n}
                </Button>
              ))}
              <Button type="secondary" disabled={page === pages} onClick={() => setPage(page + 1)}>
                ›
              </Button>
            </div>
            <PulseChart measurements={measureList.items} />
          </Card>
        </div>
        <Card>
          <div className="daily-header">
            <Button type="secondary" onClick={() => shiftDate(-1)}>
              ‹
            </Button>
            <Button>{date.toLocaleDateString("ru-RU")}</Button>
            <Button type="secondary" onClick={() => shiftDate(+1)}>
              ›
            </Button>
          </div>
          <DailyTrack date={date.toLocaleDateString("ru-RU")} />
          <UserTask />
        </Card>
      </PageLayout>
      {isAddOpen && (
        <Modal title="Новое измерение" onClose={closeAddDialog}>
          <MeasureForm measure={newMeasure} errors={addErrors} onChange={changeNewMeasure} />
          {addError && <p className="save-error">{addError}</p>}
          <div className="edit-buttons-section">
            <Button type="secondary" onClick={closeAddDialog}>
              Отмена
            </Button>
            <Button type="success" onClick={saveNewMeasure}>
              Сохранить
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
};

export default IndexPage;
