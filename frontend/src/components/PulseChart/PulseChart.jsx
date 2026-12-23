import "./styles.css";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const PulseChart = ({ measurements }) => {
  if (!measurements?.length) {
    return <p className="chart-empty">Нет данных для графика пульса</p>;
  }

  const data = [...measurements]
    .sort((a, b) => new Date(a.measured_at) - new Date(b.measured_at))
    .map((m) => ({
      time: new Date(m.measured_at).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
      pulse: m.pulse,
    }));

  return (
    <div className="chart-card">
      <h4 className="chart-title">Динамика пульса</h4>
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.08)" />
          <XAxis dataKey="time" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} domain={["auto", "auto"]} />
          <Tooltip
            formatter={(value) => [`${value} уд/мин`, "Пульс"]}
            contentStyle={{
              borderRadius: 10,
              border: "1px solid rgba(15,23,42,0.1)",
              boxShadow: "0 8px 24px rgba(15,23,42,0.12)",
            }}
          />
          <Line
            type="monotone"
            dataKey="pulse"
            stroke="#5ed4ff"
            strokeWidth={2}
            dot={{ r: 3, fill: "#5ed4ff" }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PulseChart;
