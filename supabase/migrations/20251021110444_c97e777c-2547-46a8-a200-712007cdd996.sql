-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enum for user roles
CREATE TYPE public.app_role AS ENUM ('admin', 'employee');

-- Create enum for project status
CREATE TYPE public.project_status AS ENUM ('pending', 'in_progress', 'completed');

-- Create enum for document status
CREATE TYPE public.doc_status AS ENUM ('pending', 'submitted', 'approved');

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create user_roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create function to check user role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Create customers table
CREATE TABLE public.customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_name TEXT NOT NULL,
  consumer_number TEXT,
  mobile_number TEXT NOT NULL,
  address TEXT,
  system_capacity DECIMAL(10,2),
  order_amount DECIMAL(12,2),
  order_date DATE,
  status project_status DEFAULT 'pending',
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on customers
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;

-- Create documents table
CREATE TABLE public.documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE NOT NULL,
  document_name TEXT NOT NULL,
  upload_status TEXT,
  upload_date DATE,
  notes TEXT,
  done_by TEXT,
  submitted_to TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on documents
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

-- Create new_connection table
CREATE TABLE public.new_connection (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE NOT NULL,
  document_name TEXT NOT NULL,
  submitted BOOLEAN DEFAULT FALSE,
  upload_date DATE,
  notes TEXT,
  done_by TEXT,
  handed_to TEXT,
  date_handed DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on new_connection
ALTER TABLE public.new_connection ENABLE ROW LEVEL SECURITY;

-- Create solar_checklist table
CREATE TABLE public.solar_checklist (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE NOT NULL,
  task_name TEXT NOT NULL,
  remark TEXT,
  status project_status DEFAULT 'pending',
  done_by TEXT,
  completion_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on solar_checklist
ALTER TABLE public.solar_checklist ENABLE ROW LEVEL SECURITY;

-- Create sanction table
CREATE TABLE public.sanction (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE NOT NULL,
  sanction_number TEXT,
  kw DECIMAL(10,2),
  sanction_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on sanction
ALTER TABLE public.sanction ENABLE ROW LEVEL SECURITY;

-- Create jansamarth_documents table
CREATE TABLE public.jansamarth_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE NOT NULL,
  document_name TEXT NOT NULL,
  submitted BOOLEAN DEFAULT FALSE,
  handed_to TEXT,
  in_hand_to_consumer BOOLEAN DEFAULT FALSE,
  for_submitting_bank TEXT,
  submission_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on jansamarth_documents
ALTER TABLE public.jansamarth_documents ENABLE ROW LEVEL SECURITY;

-- Create completion_report table
CREATE TABLE public.completion_report (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE NOT NULL,
  document_name TEXT NOT NULL,
  remark TEXT,
  status project_status DEFAULT 'pending',
  done_by TEXT,
  completion_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on completion_report
ALTER TABLE public.completion_report ENABLE ROW LEVEL SECURITY;

-- Create rts_documents table
CREATE TABLE public.rts_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE NOT NULL,
  document_stage TEXT NOT NULL,
  remark TEXT,
  uploaded BOOLEAN DEFAULT FALSE,
  upload_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on rts_documents
ALTER TABLE public.rts_documents ENABLE ROW LEVEL SECURITY;

-- Create wiring_status table
CREATE TABLE public.wiring_status (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE NOT NULL,
  technician_name TEXT,
  start_date DATE,
  end_date DATE,
  pv_module_no TEXT,
  aggregate_capacity DECIMAL(10,2),
  inverter_type TEXT,
  ac_voltage TEXT,
  mounting_structure TEXT,
  dcdb TEXT,
  acdb TEXT,
  cables TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on wiring_status
ALTER TABLE public.wiring_status ENABLE ROW LEVEL SECURITY;

-- Create inspection_qc table
CREATE TABLE public.inspection_qc (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE NOT NULL,
  document_name TEXT NOT NULL,
  submitted BOOLEAN DEFAULT FALSE,
  submission_date DATE,
  inward_no TEXT,
  qc_name TEXT,
  inspection_date DATE,
  inspection_approval BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on inspection_qc
ALTER TABLE public.inspection_qc ENABLE ROW LEVEL SECURITY;

-- Create release_order table
CREATE TABLE public.release_order (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE NOT NULL,
  release_date DATE,
  release_number TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on release_order
ALTER TABLE public.release_order ENABLE ROW LEVEL SECURITY;

-- Create meter_fitting table
CREATE TABLE public.meter_fitting (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE NOT NULL,
  fitting_date DATE,
  generation_meter_no TEXT,
  adani_meter_no TEXT,
  system_start_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on meter_fitting
ALTER TABLE public.meter_fitting ENABLE ROW LEVEL SECURITY;

-- Create commissioning table
CREATE TABLE public.commissioning (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE NOT NULL,
  commissioning_report TEXT,
  subsidy_received_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on commissioning
ALTER TABLE public.commissioning ENABLE ROW LEVEL SECURITY;

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE PLPGSQL
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    NEW.email
  );
  RETURN NEW;
END;
$$;

-- Create trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE PLPGSQL
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Add update triggers to all tables
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON public.customers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_documents_updated_at BEFORE UPDATE ON public.documents
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_new_connection_updated_at BEFORE UPDATE ON public.new_connection
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_solar_checklist_updated_at BEFORE UPDATE ON public.solar_checklist
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_sanction_updated_at BEFORE UPDATE ON public.sanction
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_jansamarth_documents_updated_at BEFORE UPDATE ON public.jansamarth_documents
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_completion_report_updated_at BEFORE UPDATE ON public.completion_report
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_rts_documents_updated_at BEFORE UPDATE ON public.rts_documents
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_wiring_status_updated_at BEFORE UPDATE ON public.wiring_status
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_inspection_qc_updated_at BEFORE UPDATE ON public.inspection_qc
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_release_order_updated_at BEFORE UPDATE ON public.release_order
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_meter_fitting_updated_at BEFORE UPDATE ON public.meter_fitting
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_commissioning_updated_at BEFORE UPDATE ON public.commissioning
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- RLS Policies for user_roles
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles"
  ON public.user_roles FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for customers (admin only)
CREATE POLICY "Admins can view all customers"
  ON public.customers FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert customers"
  ON public.customers FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update customers"
  ON public.customers FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete customers"
  ON public.customers FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for documents (admin only)
CREATE POLICY "Admins can manage documents"
  ON public.documents FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for new_connection (admin only)
CREATE POLICY "Admins can manage new_connection"
  ON public.new_connection FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for solar_checklist (admin only)
CREATE POLICY "Admins can manage solar_checklist"
  ON public.solar_checklist FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for sanction (admin only)
CREATE POLICY "Admins can manage sanction"
  ON public.sanction FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for jansamarth_documents (admin only)
CREATE POLICY "Admins can manage jansamarth_documents"
  ON public.jansamarth_documents FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for completion_report (admin only)
CREATE POLICY "Admins can manage completion_report"
  ON public.completion_report FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for rts_documents (admin only)
CREATE POLICY "Admins can manage rts_documents"
  ON public.rts_documents FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for wiring_status (admin only)
CREATE POLICY "Admins can manage wiring_status"
  ON public.wiring_status FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for inspection_qc (admin only)
CREATE POLICY "Admins can manage inspection_qc"
  ON public.inspection_qc FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for release_order (admin only)
CREATE POLICY "Admins can manage release_order"
  ON public.release_order FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for meter_fitting (admin only)
CREATE POLICY "Admins can manage meter_fitting"
  ON public.meter_fitting FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for commissioning (admin only)
CREATE POLICY "Admins can manage commissioning"
  ON public.commissioning FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));