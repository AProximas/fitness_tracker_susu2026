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
  steps integer,
  calories decimal(8, 2),
  sleep_time integer,
  avg_pulse decimal(5, 2),
  unique (user_id, daily_date)
);

comment on table public.daily_track is 'Дневная активность';

comment on column public.daily_track.user_id is 'ID пользователя';
comment on column public.daily_track.daily_date is 'Дата';
comment on column public.daily_track.steps is 'Шаги';
comment on column public.daily_track.calories is 'Калории';
comment on column public.daily_track.sleep_time is 'Время сна (в секундах)';
comment on column public.daily_track.avg_pulse is 'Средний пульс';
```
