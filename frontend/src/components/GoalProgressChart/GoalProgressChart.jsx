import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const GoalProgressChart = ({ dailyList, task }) => {
  if (!task) {
    return <p className="daily-track__status">Сначала задайте цель</p>;
  }

  if (!dailyList?.length) {
    return <p className="daily-track__status">Нет данных за период</p>;
  }

  const data = dailyList.map((d) => {
    const stepsPct = task.steps ? Math.round((d.steps / task.steps) * 100) : 0;
    const caloriesPct = task.calories ? Math.round((d.calories / task.calories) * 100) : 0;
    const sleepPct = task.sleep_time ? Math.round((d.sleep_time / task.sleep_time) * 100) : 0;

    return {
      date: new Date(d.daily_date).toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit" }),
      stepsPct: Math.min(stepsPct, 150),
      caloriesPct: Math.min(caloriesPct, 150),
      sleepPct: Math.min(sleepPct, 150),
    };
  });

  return (
    <div className="goal-chart">
      <p className="daily-track__title">Выполнение цели по дням</p>

      <ResponsiveContainer width="100%" height={280}>
        <ComposedChart data={data} margin={{ top: 12, right: 16, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="stepsGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5ed4ff" stopOpacity={0.95} />
              <stop offset="100%" stopColor="#5ed4ff" stopOpacity={0.35} />
            </linearGradient>
            <linearGradient id="caloriesGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#69ff5e" stopOpacity={0.95} />
              <stop offset="100%" stopColor="#69ff5e" stopOpacity={0.35} />
            </linearGradient>
            <linearGradient id="sleepGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffa712" stopOpacity={0.95} />
              <stop offset="100%" stopColor="#ffa712" stopOpacity={0.35} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.08)" />

          <XAxis dataKey="date" tick={{ fontSize: 12 }} tickMargin={8} />

          <YAxis tick={{ fontSize: 12 }} unit="%" domain={[0, 150]} ticks={[0, 50, 100, 150]} />

          <Tooltip
            formatter={(value, name) => [`${value}%`, name]}
            labelFormatter={(label) => `Дата: ${label}`}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid rgba(15,23,42,0.1)",
              boxShadow: "0 10px 28px rgba(15,23,42,0.14)",
              backgroundColor: "#ffffff",
            }}
          />

          <Legend verticalAlign="top" height={32} iconType="circle" />

          <ReferenceLine
            y={100}
            stroke="#dc3545"
            strokeDasharray="4 4"
            label={{ value: "100%", position: "right", fontSize: 10 }}
          />

          <Bar dataKey="stepsPct" name="Шаги" fill="url(#stepsGrad)" radius={[6, 6, 0, 0]} maxBarSize={18} />
          <Bar dataKey="caloriesPct" name="Калории" fill="url(#caloriesGrad)" radius={[6, 6, 0, 0]} maxBarSize={18} />
          <Bar dataKey="sleepPct" name="Сон" fill="url(#sleepGrad)" radius={[6, 6, 0, 0]} maxBarSize={18} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

export default GoalProgressChart;
