import "./styles.css";

import { useCallback, useEffect, useState } from "react";

import PageLayout from "../../components/PageLayout/PageLayout.jsx";
import { dictionaries } from "../../utils/api/dictionaries.js";
import DictionaryValues from "./DictionaryValues.jsx";
import EditDictionaryValue from "./EditDictionaryValue.jsx";

const AdministrationPage = () => {
  const [dictKey] = useState(dictionaries[0].key);
  const [items, setItems] = useState([]);
  const [currentItemId, setCurrentItemId] = useState(null);

  const dictionary = dictionaries.find((d) => d.key === dictKey);

  const updateItems = useCallback(() => {
    dictionary.api.list().then((data) => {
      setItems(data);
      setCurrentItemId((prev) => (data.some((i) => i.id === prev) ? prev : (data[0]?.id ?? null)));
    });
  }, [dictionary]);

  useEffect(() => {
    void updateItems();
  }, [updateItems]);

  const currentItem = items.find((i) => i.id === currentItemId);

  return (
    <PageLayout title="Администрирование">
      <div className="values-section">
        <DictionaryValues
          dictionary={dictionary}
          items={items.map((u) => ({ ...u, name: u.full_name || u.login }))}
          currentId={currentItemId}
          onSelect={setCurrentItemId}
          onAdd={() => {}}
        />
      </div>

      <div className="edit-section">
        {currentItem && (
          <EditDictionaryValue key={currentItem.id} item={currentItem} api={dictionary.api} onUpdate={updateItems} />
        )}
      </div>
    </PageLayout>
  );
};

export default AdministrationPage;
