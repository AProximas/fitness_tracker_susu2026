--
-- PostgreSQL database cluster dump
--

\restrict ozH2mIqn4xu6ybUcxe8CeZwEaBdAuAf54rjmkJSXz4caZMYGpxhOD4UDPZ8QYJw

SET default_transaction_read_only = off;

SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;

--
-- Roles
--

CREATE ROLE anon;
ALTER ROLE anon WITH NOSUPERUSER INHERIT NOCREATEROLE NOCREATEDB NOLOGIN NOREPLICATION NOBYPASSRLS;
CREATE ROLE app_admin;
ALTER ROLE app_admin WITH NOSUPERUSER INHERIT NOCREATEROLE NOCREATEDB NOLOGIN NOREPLICATION NOBYPASSRLS;
COMMENT ON ROLE app_admin IS 'Администратор';
CREATE ROLE app_user;
ALTER ROLE app_user WITH NOSUPERUSER INHERIT NOCREATEROLE NOCREATEDB NOLOGIN NOREPLICATION NOBYPASSRLS;
COMMENT ON ROLE app_user IS 'Пользователь';
CREATE ROLE authenticator;
ALTER ROLE authenticator WITH NOSUPERUSER NOINHERIT NOCREATEROLE NOCREATEDB LOGIN NOREPLICATION NOBYPASSRLS PASSWORD '---';
CREATE ROLE postgres;
ALTER ROLE postgres WITH SUPERUSER INHERIT CREATEROLE CREATEDB LOGIN REPLICATION BYPASSRLS PASSWORD '---';

--
-- User Configurations
--

--
-- User Config "app_user"
--

ALTER ROLE app_user SET "pgrst.db_extra_search_path" TO 'public';


--
-- Role memberships
--

GRANT anon TO authenticator WITH INHERIT FALSE GRANTED BY postgres;
GRANT app_admin TO authenticator WITH INHERIT FALSE GRANTED BY postgres;
GRANT app_user TO authenticator WITH INHERIT FALSE GRANTED BY postgres;


\unrestrict ozH2mIqn4xu6ybUcxe8CeZwEaBdAuAf54rjmkJSXz4caZMYGpxhOD4UDPZ8QYJw

--
-- Databases
--

--
-- Database "app_web" dump
--

--
-- PostgreSQL database dump
--

\restrict r4eqFibxOZg5T6B0x1NTCC7JpCAoqikXT0AlPeRfWrLFwB8qq4v6xRHqugGWgVM

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: app_web; Type: DATABASE; Schema: -; Owner: postgres
--

CREATE DATABASE app_web WITH TEMPLATE = template0 ENCODING = 'UTF8' LOCALE_PROVIDER = libc LOCALE = 'Russian_Russia.1251';


ALTER DATABASE app_web OWNER TO postgres;

\unrestrict r4eqFibxOZg5T6B0x1NTCC7JpCAoqikXT0AlPeRfWrLFwB8qq4v6xRHqugGWgVM
\connect app_web
\restrict r4eqFibxOZg5T6B0x1NTCC7JpCAoqikXT0AlPeRfWrLFwB8qq4v6xRHqugGWgVM

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: auth; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA auth;


ALTER SCHEMA auth OWNER TO postgres;

--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA auth;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


--
-- Name: get_jwt_token(json); Type: FUNCTION; Schema: auth; Owner: postgres
--

CREATE FUNCTION auth.get_jwt_token(payload json) RETURNS text
    LANGUAGE plpgsql IMMUTABLE
    SET search_path TO 'auth', 'public', 'pg_temp'
    AS $$
declare
  jwt_secret  text := '---';
  jwt_header  text := auth.to_base64url(convert_to('{"alg":"HS256","typ":"JWT"}', 'UTF8'));
  jwt_payload text := auth.to_base64url(convert_to(payload::text, 'UTF8'));
begin
  return jwt_header || '.' || jwt_payload || '.' ||
         auth.to_base64url(auth.hmac(jwt_header || '.' || jwt_payload, jwt_secret, 'sha256'));
end $$;


ALTER FUNCTION auth.get_jwt_token(payload json) OWNER TO postgres;

--
-- Name: to_base64url(bytea); Type: FUNCTION; Schema: auth; Owner: postgres
--

CREATE FUNCTION auth.to_base64url(b bytea) RETURNS text
    LANGUAGE sql IMMUTABLE
    SET search_path TO 'pg_temp'
    AS $$
  select rtrim(replace(replace(replace(encode(b, 'base64'), chr(10), ''), '+','-'), '/','_'), '=');
$$;


ALTER FUNCTION auth.to_base64url(b bytea) OWNER TO postgres;

--
-- Name: list_users(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.list_users() RETURNS TABLE(id integer, login text, full_name text, birth_date date, role text, role_name text)
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO 'auth', 'public'
    AS $$
    SELECT
        u.id,
        u.login,
        u.full_name,
        u.birthday_date,
        u.role,
        COALESCE(shobj_description(r.oid, 'pg_authid'), u.role) AS role_name
    FROM auth.users u
    LEFT JOIN pg_roles r ON r.rolname = u.role
    ORDER BY u.login;
$$;


ALTER FUNCTION public.list_users() OWNER TO postgres;

--
-- Name: login(text, text); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.login(username text, password text) RETURNS json
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'auth', 'public', 'pg_temp'
    AS $$
DECLARE
    u      record;
    claims json;
BEGIN
    -- Задержка для защиты от timing-атак
    PERFORM pg_sleep(0.3);

    SELECT
		usr.id,
        usr.login,
        usr.full_name,
        usr.pass_hash,
        usr.role,
        shobj_description(r.oid, 'pg_authid') AS role_name
    INTO u
    FROM auth.users usr
    LEFT JOIN pg_roles r ON r.rolname = usr.role
    WHERE usr.login = username;

    if not found or u.pass_hash <> auth.crypt(password, u.pass_hash) then
    raise exception 'Неверный логин или пароль' using errcode = '28000';
  end if;
  
  if u.role_name is null then
    raise exception 'У пользователя задана некоррекная роль' using errcode = '28000';
  end if;


    claims := json_build_object(
        'role',     u.role,
        'roleName', u.role_name,
        'isAdmin',  u.role = 'app_admin',
        'login',    u.login,
        'name',     u.full_name,
        'exp',      extract(epoch FROM now() + interval '8 hours')::bigint
    );

    RETURN json_build_object('token', auth.get_jwt_token(claims), 'id', u.id);

EXCEPTION
    WHEN unique_violation THEN
        RAISE EXCEPTION 'Пользователь с таким именем уже существует.'
            USING ERRCODE = '23505';
END;
$$;


ALTER FUNCTION public.login(username text, password text) OWNER TO postgres;

--
-- Name: me(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.me() RETURNS jsonb
    LANGUAGE sql
    SET search_path TO 'pg_catalog'
    AS $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), ''),
                  '{"role": "anon", "isAdmin": false}')::jsonb;
$$;


ALTER FUNCTION public.me() OWNER TO postgres;

--
-- Name: register(text, text, text, date); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.register(username text, password text, full_name text, birth_date date) RETURNS json
    LANGUAGE plpgsql SECURITY DEFINER
    AS $$
DECLARE
    u      record;
    claims json;
BEGIN
    -- Задержка для защиты от timing-атак
    PERFORM pg_sleep(0.3);

    SELECT
        usr.login,
        usr.full_name,
        usr.pass_hash,
        usr.role,
        shobj_description(r.oid, 'pg_authid') AS role_name
    INTO u
    FROM auth.users usr
    LEFT JOIN pg_roles r ON r.rolname = usr.role
    WHERE usr.login = username;

    IF NOT FOUND THEN
        INSERT INTO auth.users (login, role, full_name, birthday_date, pass_hash)
        VALUES (
            username,
            'app_user',
            full_name,
			birth_date,
            auth.crypt(password, auth.gen_salt('bf'))
        );

        SELECT
            usr.login,
            usr.full_name,
            usr.pass_hash,
            usr.role,
            shobj_description(r.oid, 'pg_authid') AS role_name
        INTO u
        FROM auth.users usr
        LEFT JOIN pg_roles r ON r.rolname = usr.role
        WHERE usr.login = username;
    END IF;

    claims := json_build_object(
        'role',     u.role,
        'roleName', u.role_name,
        'isAdmin',  u.role = 'app_admin',
        'login',    u.login,
        'name',     u.full_name,
        'exp',      extract(epoch FROM now() + interval '8 hours')::bigint
    );

    RETURN json_build_object('token', auth.get_jwt_token(claims));

EXCEPTION
    WHEN unique_violation THEN
        RAISE EXCEPTION 'Пользователь с таким именем уже существует.'
            USING ERRCODE = '23505';
END;
$$;


ALTER FUNCTION public.register(username text, password text, full_name text, birth_date date) OWNER TO postgres;

--
-- Name: update_daily_average_pulse(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.update_daily_average_pulse() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
	v_user_id int;
	v_date date;
	v_avg numeric(5, 2);
BEGIN
	v_user_id = COALESCE(NEW.user_id, OLD.user_id);
	v_date = COALESCE(NEW.measured_at::date, OLD.measured_at::date);

	SELECT ROUND(AVG(pulse)::numeric, 2)
      INTO v_avg
      FROM public.pulse_measurement
     WHERE user_id = v_user_id
       AND measured_at::date = v_date;

    -- Обновляем daily_track (если строка есть)
    UPDATE public.daily_track
       SET avg_pulse = v_avg
     WHERE user_id = v_user_id
       AND daily_date = v_date;

    -- Если строки в daily_track нет — можно вставить или проигнорировать
    -- (см. ниже: лучше вставлять через UPSERT)
    RETURN NULL;
END;
$$;


ALTER FUNCTION public.update_daily_average_pulse() OWNER TO postgres;

--
-- Name: update_user(integer, character varying, date, text); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.update_user(p_id integer, p_full_name character varying DEFAULT NULL::character varying, p_birth_date date DEFAULT NULL::date, p_role text DEFAULT NULL::text) RETURNS TABLE(id integer, login text, full_name character varying, birth_date date, role text)
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'auth', 'public'
    AS $$
BEGIN
    UPDATE auth.users AS u
       SET full_name  = COALESCE(p_full_name, u.full_name),
           birthday_date = COALESCE(birthday_date, u.birthday_date),
           role       = COALESCE(p_role, u.role)
     WHERE u.id = p_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Пользователь с id=% не найден', p_id
            USING ERRCODE = 'P0002';
    END IF;

    RETURN QUERY
    SELECT
        u.id,
        u.login,
        u.full_name,
        u.birthday_date,
        u.role
    FROM auth.users AS u
    WHERE u.id = p_id;
END;
$$;


ALTER FUNCTION public.update_user(p_id integer, p_full_name character varying, p_birth_date date, p_role text) OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: users; Type: TABLE; Schema: auth; Owner: postgres
--

CREATE TABLE auth.users (
    id integer NOT NULL,
    full_name character varying(128) NOT NULL,
    birthday_date date NOT NULL,
    login text NOT NULL,
    role text NOT NULL,
    pass_hash text NOT NULL
);


ALTER TABLE auth.users OWNER TO postgres;

--
-- Name: TABLE users; Type: COMMENT; Schema: auth; Owner: postgres
--

COMMENT ON TABLE auth.users IS 'Пользователи';


--
-- Name: COLUMN users.full_name; Type: COMMENT; Schema: auth; Owner: postgres
--

COMMENT ON COLUMN auth.users.full_name IS 'ФИО';


--
-- Name: COLUMN users.birthday_date; Type: COMMENT; Schema: auth; Owner: postgres
--

COMMENT ON COLUMN auth.users.birthday_date IS 'Дата рождения';


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: auth; Owner: postgres
--

ALTER TABLE auth.users ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME auth.users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: age_limit; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.age_limit (
    id integer NOT NULL,
    age_min integer,
    age_max integer,
    pulse_limit integer
);


ALTER TABLE public.age_limit OWNER TO postgres;

--
-- Name: TABLE age_limit; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.age_limit IS 'Возрастной порог пульса';


--
-- Name: COLUMN age_limit.age_min; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.age_limit.age_min IS 'Возраст от';


--
-- Name: COLUMN age_limit.age_max; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.age_limit.age_max IS 'Возраст до';


--
-- Name: COLUMN age_limit.pulse_limit; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.age_limit.pulse_limit IS 'Верхний порог пульса';


--
-- Name: age_limit_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.age_limit ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.age_limit_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: daily_track; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.daily_track (
    id integer NOT NULL,
    user_id integer NOT NULL,
    daily_date date NOT NULL,
    steps integer,
    calories numeric(8,2),
    sleep_time integer,
    avg_pulse numeric(5,2),
    CONSTRAINT daily_track_avg_pulse_check CHECK (((avg_pulse >= (20)::numeric) AND (avg_pulse <= (300)::numeric))),
    CONSTRAINT daily_track_calories_check CHECK ((calories >= (0)::numeric)),
    CONSTRAINT daily_track_sleep_time_check CHECK ((sleep_time >= 0)),
    CONSTRAINT daily_track_steps_check CHECK ((steps >= 0))
);


ALTER TABLE public.daily_track OWNER TO postgres;

--
-- Name: TABLE daily_track; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.daily_track IS 'Дневная активность';


--
-- Name: COLUMN daily_track.user_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.daily_track.user_id IS 'ID пользователя';


--
-- Name: COLUMN daily_track.daily_date; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.daily_track.daily_date IS 'Дата';


--
-- Name: COLUMN daily_track.steps; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.daily_track.steps IS 'Шаги';


--
-- Name: COLUMN daily_track.calories; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.daily_track.calories IS 'Калории';


--
-- Name: COLUMN daily_track.sleep_time; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.daily_track.sleep_time IS 'Время сна (в секундах)';


--
-- Name: COLUMN daily_track.avg_pulse; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.daily_track.avg_pulse IS 'Средний пульс';


--
-- Name: daily_track_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.daily_track ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.daily_track_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: pulse_measurement; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pulse_measurement (
    id integer NOT NULL,
    user_id integer NOT NULL,
    measured_at timestamp without time zone DEFAULT now() NOT NULL,
    pulse integer NOT NULL,
    CONSTRAINT pulse_measurement_pulse_check CHECK (((pulse >= 20) AND (pulse <= 300)))
);


ALTER TABLE public.pulse_measurement OWNER TO postgres;

--
-- Name: TABLE pulse_measurement; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.pulse_measurement IS 'Замер пульса';


--
-- Name: COLUMN pulse_measurement.user_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.pulse_measurement.user_id IS 'ID пользователя';


--
-- Name: COLUMN pulse_measurement.pulse; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.pulse_measurement.pulse IS 'Пульс';


--
-- Name: pulse_measurement_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.pulse_measurement ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.pulse_measurement_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: user_tasks; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_tasks (
    id integer NOT NULL,
    user_id integer NOT NULL,
    steps integer,
    calories numeric(8,2),
    sleep_time integer,
    CONSTRAINT user_tasks_calories_check CHECK ((calories >= (0)::numeric)),
    CONSTRAINT user_tasks_sleep_time_check CHECK ((sleep_time >= 0)),
    CONSTRAINT user_tasks_steps_check CHECK ((steps >= 0))
);


ALTER TABLE public.user_tasks OWNER TO postgres;

--
-- Name: TABLE user_tasks; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.user_tasks IS 'Цели пользователя';


--
-- Name: COLUMN user_tasks.user_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.user_tasks.user_id IS 'ID пользователя';


--
-- Name: COLUMN user_tasks.steps; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.user_tasks.steps IS 'Шаги';


--
-- Name: COLUMN user_tasks.calories; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.user_tasks.calories IS 'Калории';


--
-- Name: COLUMN user_tasks.sleep_time; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.user_tasks.sleep_time IS 'Время сна (в секундах)';


--
-- Name: user_tasks_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.user_tasks ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.user_tasks_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);

--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: auth; Owner: postgres
--

SELECT pg_catalog.setval('auth.users_id_seq', 5, true);


--
-- Name: age_limit_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.age_limit_id_seq', 1, false);


--
-- Name: daily_track_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.daily_track_id_seq', 9, true);


--
-- Name: pulse_measurement_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.pulse_measurement_id_seq', 20, true);


--
-- Name: user_tasks_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.user_tasks_id_seq', 1, true);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: auth; Owner: postgres
--

ALTER TABLE ONLY auth.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: age_limit age_limit_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.age_limit
    ADD CONSTRAINT age_limit_pkey PRIMARY KEY (id);


--
-- Name: daily_track daily_track_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.daily_track
    ADD CONSTRAINT daily_track_pkey PRIMARY KEY (id);


--
-- Name: daily_track daily_track_user_id_daily_date_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.daily_track
    ADD CONSTRAINT daily_track_user_id_daily_date_key UNIQUE (user_id, daily_date);


--
-- Name: pulse_measurement pulse_measurement_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pulse_measurement
    ADD CONSTRAINT pulse_measurement_pkey PRIMARY KEY (id);


--
-- Name: user_tasks user_tasks_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_tasks
    ADD CONSTRAINT user_tasks_pkey PRIMARY KEY (id);


--
-- Name: user_tasks user_tasks_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_tasks
    ADD CONSTRAINT user_tasks_user_id_key UNIQUE (user_id);


--
-- Name: pulse_measurement trg_update_daily_average_pulse; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_update_daily_average_pulse AFTER INSERT OR DELETE OR UPDATE ON public.pulse_measurement FOR EACH ROW EXECUTE FUNCTION public.update_daily_average_pulse();


--
-- Name: daily_track daily_track_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.daily_track
    ADD CONSTRAINT daily_track_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: pulse_measurement pulse_measurement_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pulse_measurement
    ADD CONSTRAINT pulse_measurement_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: user_tasks user_tasks_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_tasks
    ADD CONSTRAINT user_tasks_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: SCHEMA auth; Type: ACL; Schema: -; Owner: postgres
--

GRANT USAGE ON SCHEMA auth TO app_admin;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: pg_database_owner
--

GRANT USAGE ON SCHEMA public TO anon;
GRANT USAGE ON SCHEMA public TO app_user;
GRANT USAGE ON SCHEMA public TO app_admin;


--
-- Name: FUNCTION list_users(); Type: ACL; Schema: public; Owner: postgres
--

REVOKE ALL ON FUNCTION public.list_users() FROM PUBLIC;
GRANT ALL ON FUNCTION public.list_users() TO app_admin;


--
-- Name: FUNCTION login(username text, password text); Type: ACL; Schema: public; Owner: postgres
--

REVOKE ALL ON FUNCTION public.login(username text, password text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.login(username text, password text) TO anon;
GRANT ALL ON FUNCTION public.login(username text, password text) TO app_user;
GRANT ALL ON FUNCTION public.login(username text, password text) TO app_admin;


--
-- Name: FUNCTION me(); Type: ACL; Schema: public; Owner: postgres
--

REVOKE ALL ON FUNCTION public.me() FROM PUBLIC;
GRANT ALL ON FUNCTION public.me() TO anon;
GRANT ALL ON FUNCTION public.me() TO app_user;
GRANT ALL ON FUNCTION public.me() TO app_admin;


--
-- Name: FUNCTION register(username text, password text, full_name text, birth_date date); Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON FUNCTION public.register(username text, password text, full_name text, birth_date date) TO anon;


--
-- Name: TABLE users; Type: ACL; Schema: auth; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE auth.users TO app_admin;


--
-- Name: SEQUENCE users_id_seq; Type: ACL; Schema: auth; Owner: postgres
--

GRANT SELECT,USAGE ON SEQUENCE auth.users_id_seq TO app_admin;


--
-- Name: TABLE age_limit; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT ON TABLE public.age_limit TO app_user;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.age_limit TO app_admin;


--
-- Name: SEQUENCE age_limit_id_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,USAGE ON SEQUENCE public.age_limit_id_seq TO app_user;
GRANT SELECT,USAGE ON SEQUENCE public.age_limit_id_seq TO app_admin;


--
-- Name: TABLE daily_track; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,UPDATE ON TABLE public.daily_track TO app_user;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.daily_track TO app_admin;


--
-- Name: SEQUENCE daily_track_id_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,USAGE ON SEQUENCE public.daily_track_id_seq TO app_user;
GRANT SELECT,USAGE ON SEQUENCE public.daily_track_id_seq TO app_admin;


--
-- Name: TABLE pulse_measurement; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT ON TABLE public.pulse_measurement TO app_user;


--
-- Name: TABLE user_tasks; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,UPDATE ON TABLE public.user_tasks TO app_user;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.user_tasks TO app_admin;


--
-- Name: SEQUENCE user_tasks_id_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,USAGE ON SEQUENCE public.user_tasks_id_seq TO app_user;
GRANT SELECT,USAGE ON SEQUENCE public.user_tasks_id_seq TO app_admin;


--
-- PostgreSQL database dump complete
--

\unrestrict r4eqFibxOZg5T6B0x1NTCC7JpCAoqikXT0AlPeRfWrLFwB8qq4v6xRHqugGWgVM


--
-- PostgreSQL database cluster dump complete
--

