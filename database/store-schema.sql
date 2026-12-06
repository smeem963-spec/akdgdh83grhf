--
-- PostgreSQL database dump
--

\restrict 6AeVTN6wR7naR8hgRgEXXWYCZe0tvJN4Kxqog6eMU7IZ6L8bC9DkQM3bNc0JrKz

-- Dumped from database version 18.7 (3190d2f)
-- Dumped by pg_dump version 18.7 (Ubuntu 18.7-1.pgdg24.04+5)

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
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA public;


--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON SCHEMA public IS 'standard public schema';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: store_account_contacts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.store_account_contacts (
    phone text NOT NULL,
    email text NOT NULL,
    user_id uuid,
    CONSTRAINT store_account_contacts_sa_mobile CHECK ((phone ~ '^[+]9665[0-9]{8}$'::text))
);


--
-- Name: store_account_profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.store_account_profiles (
    user_id uuid NOT NULL,
    first_name text NOT NULL,
    last_name text NOT NULL
);


--
-- Name: store_account_sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.store_account_sessions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    name text NOT NULL,
    expires_at timestamp with time zone NOT NULL
);


--
-- Name: store_cart_coupons; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.store_cart_coupons (
    session_id uuid NOT NULL,
    code text NOT NULL
);


--
-- Name: store_carts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.store_carts (
    session_id uuid NOT NULL,
    product_id integer NOT NULL,
    quantity integer NOT NULL,
    variant text DEFAULT ''::text NOT NULL
);


--
-- Name: store_checkout_drafts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.store_checkout_drafts (
    session_id uuid NOT NULL,
    details jsonb NOT NULL
);


--
-- Name: store_coupons; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.store_coupons (
    code text NOT NULL,
    amount integer NOT NULL,
    kind text NOT NULL,
    minimum_subtotal_halalas integer DEFAULT 0 NOT NULL,
    starts_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone,
    CONSTRAINT store_coupons_amount CHECK (((minimum_subtotal_halalas >= 0) AND (((kind = 'fixed'::text) AND (amount > 0)) OR ((kind = 'percent'::text) AND ((amount >= 1) AND (amount <= 10000)))))),
    CONSTRAINT store_coupons_code_format CHECK ((code ~ '^[A-Z0-9_-]{1,64}$'::text))
);


--
-- Name: store_delivery_rules; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.store_delivery_rules (
    city_id integer NOT NULL,
    cutoff_minute integer NOT NULL,
    order_days jsonb NOT NULL,
    delivery_days jsonb NOT NULL,
    closed_dates jsonb DEFAULT '[]'::jsonb NOT NULL,
    products jsonb NOT NULL,
    enabled boolean DEFAULT true NOT NULL,
    all_products_eligible boolean DEFAULT false NOT NULL,
    CONSTRAINT store_delivery_rules_cutoff CHECK (((cutoff_minute >= 1) AND (cutoff_minute <= 1440)))
);


--
-- Name: store_messages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.store_messages (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    message text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: store_orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.store_orders (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    session_id uuid NOT NULL,
    customer_name text NOT NULL,
    address text NOT NULL,
    phone text NOT NULL,
    identity_last_four text NOT NULL,
    items jsonb NOT NULL,
    total_halalas integer NOT NULL,
    pay_mode text NOT NULL,
    down_payment_halalas integer DEFAULT 0 NOT NULL,
    months integer DEFAULT 0 NOT NULL,
    status text DEFAULT 'awaiting_payment_connection'::text NOT NULL,
    idempotency_key uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    coupon_code text,
    discount_halalas integer DEFAULT 0 NOT NULL
);


--
-- Name: store_preferences; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.store_preferences (
    session_id uuid NOT NULL,
    wishlist jsonb DEFAULT '[]'::jsonb NOT NULL,
    addresses jsonb DEFAULT '[]'::jsonb NOT NULL,
    default_address text DEFAULT ''::text NOT NULL,
    delivery_location jsonb,
    language text DEFAULT 'ar'::text NOT NULL,
    favorite_notes jsonb DEFAULT '{}'::jsonb NOT NULL,
    comparison jsonb DEFAULT '[]'::jsonb NOT NULL,
    account_dark_mode boolean
);


--
-- Name: store_registration_demos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.store_registration_demos (
    visitor_id uuid NOT NULL,
    started_at timestamp with time zone NOT NULL,
    issued_at timestamp with time zone NOT NULL,
    attempts integer DEFAULT 0 NOT NULL,
    resends integer DEFAULT 0 NOT NULL,
    session_expires_at timestamp with time zone
);


--
-- Name: store_reviews; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.store_reviews (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    product_id integer NOT NULL,
    name text NOT NULL,
    rating integer NOT NULL,
    comment text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    summary text DEFAULT ''::text NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    moderated_by uuid,
    moderated_at timestamp with time zone
);


--
-- Name: store_visitor_sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.store_visitor_sessions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    owner_id uuid DEFAULT gen_random_uuid() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: store_wallet_entries; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.store_wallet_entries (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    kind text NOT NULL,
    amount_halalas integer NOT NULL,
    source text NOT NULL,
    reference text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT store_wallet_entries_amount CHECK (((amount_halalas > 0) AND (kind = ANY (ARRAY['topup'::text, 'spend'::text])) AND (length(source) > 0) AND (length(reference) > 0)))
);


--
-- Name: store_account_contacts store_account_contacts_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_account_contacts
    ADD CONSTRAINT store_account_contacts_email_key UNIQUE (email);


--
-- Name: store_account_contacts store_account_contacts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_account_contacts
    ADD CONSTRAINT store_account_contacts_pkey PRIMARY KEY (phone);


--
-- Name: store_account_contacts store_account_contacts_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_account_contacts
    ADD CONSTRAINT store_account_contacts_user_id_key UNIQUE (user_id);


--
-- Name: store_account_profiles store_account_profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_account_profiles
    ADD CONSTRAINT store_account_profiles_pkey PRIMARY KEY (user_id);


--
-- Name: store_account_sessions store_account_sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_account_sessions
    ADD CONSTRAINT store_account_sessions_pkey PRIMARY KEY (id);


--
-- Name: store_cart_coupons store_cart_coupons_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_cart_coupons
    ADD CONSTRAINT store_cart_coupons_pkey PRIMARY KEY (session_id);


--
-- Name: store_carts store_carts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_carts
    ADD CONSTRAINT store_carts_pkey PRIMARY KEY (session_id, product_id);


--
-- Name: store_checkout_drafts store_checkout_drafts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_checkout_drafts
    ADD CONSTRAINT store_checkout_drafts_pkey PRIMARY KEY (session_id);


--
-- Name: store_coupons store_coupons_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_coupons
    ADD CONSTRAINT store_coupons_pkey PRIMARY KEY (code);


--
-- Name: store_delivery_rules store_delivery_rules_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_delivery_rules
    ADD CONSTRAINT store_delivery_rules_pkey PRIMARY KEY (city_id);


--
-- Name: store_messages store_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_messages
    ADD CONSTRAINT store_messages_pkey PRIMARY KEY (id);


--
-- Name: store_orders store_orders_idempotency_key_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_orders
    ADD CONSTRAINT store_orders_idempotency_key_key UNIQUE (idempotency_key);


--
-- Name: store_orders store_orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_orders
    ADD CONSTRAINT store_orders_pkey PRIMARY KEY (id);


--
-- Name: store_preferences store_preferences_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_preferences
    ADD CONSTRAINT store_preferences_pkey PRIMARY KEY (session_id);


--
-- Name: store_registration_demos store_registration_demos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_registration_demos
    ADD CONSTRAINT store_registration_demos_pkey PRIMARY KEY (visitor_id);


--
-- Name: store_reviews store_reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_reviews
    ADD CONSTRAINT store_reviews_pkey PRIMARY KEY (id);


--
-- Name: store_visitor_sessions store_visitor_sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_visitor_sessions
    ADD CONSTRAINT store_visitor_sessions_pkey PRIMARY KEY (id);


--
-- Name: store_wallet_entries store_wallet_entries_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_wallet_entries
    ADD CONSTRAINT store_wallet_entries_pkey PRIMARY KEY (id);


--
-- Name: store_wallet_entries store_wallet_entries_source_reference; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_wallet_entries
    ADD CONSTRAINT store_wallet_entries_source_reference UNIQUE (source, reference);


--
-- Name: store_wallet_entries_owner_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX store_wallet_entries_owner_date ON public.store_wallet_entries USING btree (user_id, created_at, id);


--
-- Name: store_cart_coupons store_cart_coupons_code_store_coupons_code_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_cart_coupons
    ADD CONSTRAINT store_cart_coupons_code_store_coupons_code_fkey FOREIGN KEY (code) REFERENCES public.store_coupons(code) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict 6AeVTN6wR7naR8hgRgEXXWYCZe0tvJN4Kxqog6eMU7IZ6L8bC9DkQM3bNc0JrKz

