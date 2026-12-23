# Фитнес-трекер

Прототип: учёт ежедневной активности, замеров пульса и целей пользователя.

## Стек

PostgreSQL (PL/pgSQL) + React 19 / Vite / Recharts 3. HTTP/JSON.

## Запуск

Создание базы данных согласно fitness.sql, затем установка REACT и зависимостей.
```
npm install 
npm run dev
```
Для работы также требуется запустить базу данных через PostgREST.

## Структура

fitness.sql    — схема БД и API-функции  
frontend/      — веб-интерфейс

## БД
Схемы auth и public:

-- auth.users — профили (id, full_name, birthday_date, login, role, pass_hash)  
-- public.daily_track — активность по дням (steps, calories, sleep_time, avg_pulse), UNIQUE(user_id, daily_date)  
-- public.pulse_measurement — замеры пульса (measured_at, pulse)  
-- public.user_tasks — цели (steps, calories, sleep_time), индекс user_tasks_user_id_key  
-- public.age_limit — возрастные пороги (age_min, age_max, pulse_limit)  

## API
PL/pgSQL-функции: регистрация/авторизация, дневная активность, замеры пульса, цели, возрастные пороги, анализ пульса, выборка за период.

## Роли
anon - неавторизованный пользователь  
app_user - свои метрики  
app_admin - администрирование  

## Страницы
LoginPage, IndexPage, AdministrationPage, Page404, NoPermissionPage.

