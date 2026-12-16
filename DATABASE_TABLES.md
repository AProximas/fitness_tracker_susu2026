```
create table if not exists public.users (
  id integer generated always as identity primary key,
  full_name varchar(128) not null,
  birthday_date date not null
);

comment on table public.users is 'Пользователи';

comment on column public.users.full_name is 'ФИО';
comment on column public.users.birthday_date is 'Дата рождения';

create table if not exists public.daily_track (
  id integer generated always as identity primary key,
  user_id integer not null references public.users (id) on delete cascade,
  daily_date date not null,
  steps integer check (steps >= 0),
  calories decimal(8, 2) check (calories >= 0),
  sleep_time integer check (sleep_time >= 0),
  avg_pulse decimal(5, 2) check (avg_pulse >= 0),
  unique (user_id, daily_date)
);

comment on table public.daily_track is 'Дневная активность';

comment on column public.daily_track.user_id is 'ID пользователя';
comment on column public.daily_track.daily_date is 'Дата';
comment on column public.daily_track.steps is 'Шаги';
comment on column public.daily_track.calories is 'Калории';
comment on column public.daily_track.sleep_time is 'Время сна (в секундах)';
comment on column public.daily_track.avg_pulse is 'Средний пульс';

create table if not exists public.user_tasks (
  id integer generated always as identity primary key,
  user_id integer not null references public.users (id) on delete cascade,
  steps integer check (steps >= 0),
  calories decimal(8, 2) check (calories >= 0),
  sleep_time integer check (sleep_time >= 0),
  unique(user_id)
);

comment on table public.user_tasks is 'Цели пользователя';

comment on column public.user_tasks.user_id is 'ID пользователя';
comment on column public.user_tasks.steps is 'Шаги';
comment on column public.user_tasks.calories is 'Калории';
comment on column public.user_tasks.sleep_time is 'Время сна (в секундах)';

create table if not exists public.pulse_measurement (
  id integer generated always as identity primary key,
  user_id integer not null references public.users (id) on delete cascade,
  measured_at timestamp not null default now(),
  pulse integer not null check (pulse between 20 and 300)
);

comment on table public.pulse_measurement is 'Замер пульса';

comment on column public.pulse_measurement.user_id is 'ID пользователя';
comment on column public.pulse_measurement.pulse is 'Пульс';

create table if not exists public.age_limit (
  id integer generated always as identity primary key,
  age_min integer,
  age_max integer,
  pulse_limit integer
);

comment on table public.age_limit is 'Возрастной порог пульса';

comment on column public.age_limit.age_min is 'Возраст от';
comment on column public.age_limit.age_max is 'Возраст до';
comment on column public.age_limit.pulse_limit is 'Верхний порог пульса';
```
