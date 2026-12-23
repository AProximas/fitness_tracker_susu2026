BEGIN;


CREATE TABLE IF NOT EXISTS auth.users
(
    id integer NOT NULL GENERATED ALWAYS AS IDENTITY ( INCREMENT 1 START 1 MINVALUE 1 MAXVALUE 2147483647 CACHE 1 ),
    full_name character varying(128) COLLATE pg_catalog."default" NOT NULL,
    birthday_date date NOT NULL,
    login text COLLATE pg_catalog."default" NOT NULL,
    role text COLLATE pg_catalog."default" NOT NULL,
    pass_hash text COLLATE pg_catalog."default" NOT NULL,
    CONSTRAINT users_pkey PRIMARY KEY (id)
);

COMMENT ON TABLE auth.users
    IS 'Пользователи';

COMMENT ON COLUMN auth.users.full_name
    IS 'ФИО';

COMMENT ON COLUMN auth.users.birthday_date
    IS 'Дата рождения';

CREATE TABLE IF NOT EXISTS public.age_limit
(
    id integer NOT NULL GENERATED ALWAYS AS IDENTITY ( INCREMENT 1 START 1 MINVALUE 1 MAXVALUE 2147483647 CACHE 1 ),
    age_min integer,
    age_max integer,
    pulse_limit integer,
    CONSTRAINT age_limit_pkey PRIMARY KEY (id)
);

COMMENT ON TABLE public.age_limit
    IS 'Возрастной порог пульса';

COMMENT ON COLUMN public.age_limit.age_min
    IS 'Возраст от';

COMMENT ON COLUMN public.age_limit.age_max
    IS 'Возраст до';

COMMENT ON COLUMN public.age_limit.pulse_limit
    IS 'Верхний порог пульса';

CREATE TABLE IF NOT EXISTS public.daily_track
(
    id integer NOT NULL GENERATED ALWAYS AS IDENTITY ( INCREMENT 1 START 1 MINVALUE 1 MAXVALUE 2147483647 CACHE 1 ),
    user_id integer NOT NULL,
    daily_date date NOT NULL,
    steps integer,
    calories numeric(8, 2),
    sleep_time integer,
    avg_pulse numeric(5, 2),
    CONSTRAINT daily_track_pkey PRIMARY KEY (id),
    CONSTRAINT daily_track_user_id_daily_date_key UNIQUE (user_id, daily_date)
);

COMMENT ON TABLE public.daily_track
    IS 'Дневная активность';

COMMENT ON COLUMN public.daily_track.user_id
    IS 'ID пользователя';

COMMENT ON COLUMN public.daily_track.daily_date
    IS 'Дата';

COMMENT ON COLUMN public.daily_track.steps
    IS 'Шаги';

COMMENT ON COLUMN public.daily_track.calories
    IS 'Калории';

COMMENT ON COLUMN public.daily_track.sleep_time
    IS 'Время сна (в секундах)';

COMMENT ON COLUMN public.daily_track.avg_pulse
    IS 'Средний пульс';

CREATE TABLE IF NOT EXISTS public.pulse_measurement
(
    id integer NOT NULL GENERATED ALWAYS AS IDENTITY ( INCREMENT 1 START 1 MINVALUE 1 MAXVALUE 2147483647 CACHE 1 ),
    user_id integer NOT NULL,
    measured_at timestamp without time zone NOT NULL DEFAULT now(),
    pulse integer NOT NULL,
    CONSTRAINT pulse_measurement_pkey PRIMARY KEY (id)
);

COMMENT ON TABLE public.pulse_measurement
    IS 'Замер пульса';

COMMENT ON COLUMN public.pulse_measurement.user_id
    IS 'ID пользователя';

COMMENT ON COLUMN public.pulse_measurement.pulse
    IS 'Пульс';

CREATE TABLE IF NOT EXISTS public.user_tasks
(
    id integer NOT NULL GENERATED ALWAYS AS IDENTITY ( INCREMENT 1 START 1 MINVALUE 1 MAXVALUE 2147483647 CACHE 1 ),
    user_id integer NOT NULL,
    steps integer,
    calories numeric(8, 2),
    sleep_time integer,
    CONSTRAINT user_tasks_pkey PRIMARY KEY (id),
    CONSTRAINT user_tasks_user_id_key UNIQUE (user_id)
);

COMMENT ON TABLE public.user_tasks
    IS 'Цели пользователя';

COMMENT ON COLUMN public.user_tasks.user_id
    IS 'ID пользователя';

COMMENT ON COLUMN public.user_tasks.steps
    IS 'Шаги';

COMMENT ON COLUMN public.user_tasks.calories
    IS 'Калории';

COMMENT ON COLUMN public.user_tasks.sleep_time
    IS 'Время сна (в секундах)';

ALTER TABLE IF EXISTS public.daily_track
    ADD CONSTRAINT daily_track_user_id_fkey FOREIGN KEY (user_id)
    REFERENCES auth.users (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE CASCADE;


ALTER TABLE IF EXISTS public.pulse_measurement
    ADD CONSTRAINT pulse_measurement_user_id_fkey FOREIGN KEY (user_id)
    REFERENCES auth.users (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE CASCADE;


ALTER TABLE IF EXISTS public.user_tasks
    ADD CONSTRAINT user_tasks_user_id_fkey FOREIGN KEY (user_id)
    REFERENCES auth.users (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS user_tasks_user_id_key
    ON public.user_tasks(user_id);

END;
