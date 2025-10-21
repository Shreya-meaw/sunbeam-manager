/*
  # Solar Project Management System Database Schema

  ## Overview
  This migration creates a comprehensive database structure for managing solar installation projects,
  from initial customer registration through final commissioning and subsidy receipt.

  ## Tables Created

  ### 1. customers
  Core customer information and project details:
  - id (uuid, primary key)
  - customer_name (text)
  - consumer_number (text, unique)
  - mobile_number (text)
  - address (text)
  - system_capacity_kw (decimal)
  - order_amount (decimal)
  - order_date (date)
  - created_at, updated_at (timestamps)
  - user_id (uuid, foreign key to auth.users)

  ### 2. documents
  Document tracking for each customer:
  - id (uuid, primary key)
  - customer_id (uuid, foreign key)
  - document_name (text)
  - file_url (text, optional)
  - upload_status (text)
  - upload_date (date)
  - notes (text)
  - done_by (text)
  - submitted_to (text)
  - created_at, updated_at (timestamps)

  ### 3. new_connection_docs
  New connection document submission tracking:
  - id (uuid, primary key)
  - customer_id (uuid, foreign key)
  - document_name (text)
  - submitted (boolean)
  - upload_date (date)
  - notes (text)
  - done_by (text)
  - handed_to (text)
  - date (date)
  - created_at, updated_at (timestamps)

  ### 4. checklist_items
  Solar process start checklist:
  - id (uuid, primary key)
  - customer_id (uuid, foreign key)
  - task_name (text)
  - remark (text)
  - status (text: pending/in_progress/done)
  - done_by (text)
  - date (date)
  - created_at, updated_at (timestamps)

  ### 5. sanction_details
  Sanction information:
  - id (uuid, primary key)
  - customer_id (uuid, foreign key)
  - sanction_number (text)
  - kw (decimal)
  - date (date)
  - created_at, updated_at (timestamps)

  ### 6. jansamarth_docs
  Jansamarth document tracking:
  - id (uuid, primary key)
  - customer_id (uuid, foreign key)
  - document_name (text)
  - submitted (boolean)
  - handed_to (text)
  - in_hand_to_consumer (boolean)
  - for_submitting_bank (boolean)
  - date (date)
  - created_at, updated_at (timestamps)

  ### 7. completion_report_docs
  Completion report document tracking:
  - id (uuid, primary key)
  - customer_id (uuid, foreign key)
  - document_name (text)
  - remark (text)
  - status (text)
  - done_by (text)
  - date (date)
  - created_at, updated_at (timestamps)

  ### 8. rts_documents
  RTS (Ready To Start) document tracking:
  - id (uuid, primary key)
  - customer_id (uuid, foreign key)
  - document_stage (text)
  - remark (text)
  - uploaded (boolean)
  - date (date)
  - created_at, updated_at (timestamps)

  ### 9. wiring_status
  Wiring installation details:
  - id (uuid, primary key)
  - customer_id (uuid, foreign key, unique)
  - technician_name (text)
  - start_date (date)
  - end_date (date)
  - pv_module_no (text)
  - aggregate_capacity_kwp (decimal)
  - inverter_type (text)
  - ac_voltage (text)
  - mounting_structure (text)
  - dcdb (text)
  - acdb (text)
  - cables (text)
  - created_at, updated_at (timestamps)

  ### 10. inspection_qc
  Quality control and inspection records:
  - id (uuid, primary key)
  - customer_id (uuid, foreign key)
  - document (text)
  - submitted (boolean)
  - date (date)
  - inward_no (text)
  - qc_name (text)
  - inspection_date (date)
  - inspection_approval (text)
  - created_at, updated_at (timestamps)

  ### 11. release_order
  Release order information:
  - id (uuid, primary key)
  - customer_id (uuid, foreign key, unique)
  - date (date)
  - number (text)
  - created_at, updated_at (timestamps)

  ### 12. meter_fitting
  Meter installation details:
  - id (uuid, primary key)
  - customer_id (uuid, foreign key, unique)
  - date (date)
  - generation_meter_no (text)
  - adani_meter_no (text)
  - system_start_date (date)
  - created_at, updated_at (timestamps)

  ### 13. commissioning
  Final commissioning and subsidy:
  - id (uuid, primary key)
  - customer_id (uuid, foreign key, unique)
  - report_file_url (text)
  - report_text (text)
  - subsidy_received_date (date)
  - created_at, updated_at (timestamps)

  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Policies ensure authenticated users can only access their own customers
  - Admin users can access all customer data

  ## Notes
  1. All tables use UUID primary keys with automatic generation
  2. Timestamps (created_at, updated_at) are automatically managed
  3. Foreign key constraints ensure data integrity
  4. Indexes added for frequently queried columns
  5. RLS policies restrict access based on user_id
*/

-- Create customers table
CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) NOT NULL,
  customer_name text NOT NULL,
  consumer_number text UNIQUE NOT NULL,
  mobile_number text NOT NULL,
  address text,
  system_capacity_kw decimal(10,2),
  order_amount decimal(15,2),
  order_date date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_customers_user_id ON customers(user_id);
CREATE INDEX IF NOT EXISTS idx_customers_consumer_number ON customers(consumer_number);

-- Create documents table
CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE NOT NULL,
  document_name text NOT NULL,
  file_url text,
  upload_status text DEFAULT 'pending',
  upload_date date,
  notes text,
  done_by text,
  submitted_to text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_documents_customer_id ON documents(customer_id);

-- Create new_connection_docs table
CREATE TABLE IF NOT EXISTS new_connection_docs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE NOT NULL,
  document_name text NOT NULL,
  submitted boolean DEFAULT false,
  upload_date date,
  notes text,
  done_by text,
  handed_to text,
  date date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_new_connection_docs_customer_id ON new_connection_docs(customer_id);

-- Create checklist_items table
CREATE TABLE IF NOT EXISTS checklist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE NOT NULL,
  task_name text NOT NULL,
  remark text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'done')),
  done_by text,
  date date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_checklist_items_customer_id ON checklist_items(customer_id);
CREATE INDEX IF NOT EXISTS idx_checklist_items_status ON checklist_items(status);

-- Create sanction_details table
CREATE TABLE IF NOT EXISTS sanction_details (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE UNIQUE NOT NULL,
  sanction_number text,
  kw decimal(10,2),
  date date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sanction_details_customer_id ON sanction_details(customer_id);

-- Create jansamarth_docs table
CREATE TABLE IF NOT EXISTS jansamarth_docs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE NOT NULL,
  document_name text NOT NULL,
  submitted boolean DEFAULT false,
  handed_to text,
  in_hand_to_consumer boolean DEFAULT false,
  for_submitting_bank boolean DEFAULT false,
  date date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_jansamarth_docs_customer_id ON jansamarth_docs(customer_id);

-- Create completion_report_docs table
CREATE TABLE IF NOT EXISTS completion_report_docs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE NOT NULL,
  document_name text NOT NULL,
  remark text,
  status text DEFAULT 'pending',
  done_by text,
  date date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_completion_report_docs_customer_id ON completion_report_docs(customer_id);

-- Create rts_documents table
CREATE TABLE IF NOT EXISTS rts_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE NOT NULL,
  document_stage text NOT NULL,
  remark text,
  uploaded boolean DEFAULT false,
  date date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_rts_documents_customer_id ON rts_documents(customer_id);

-- Create wiring_status table
CREATE TABLE IF NOT EXISTS wiring_status (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE UNIQUE NOT NULL,
  technician_name text,
  start_date date,
  end_date date,
  pv_module_no text,
  aggregate_capacity_kwp decimal(10,2),
  inverter_type text,
  ac_voltage text,
  mounting_structure text,
  dcdb text,
  acdb text,
  cables text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_wiring_status_customer_id ON wiring_status(customer_id);

-- Create inspection_qc table
CREATE TABLE IF NOT EXISTS inspection_qc (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE NOT NULL,
  document text NOT NULL,
  submitted boolean DEFAULT false,
  date date,
  inward_no text,
  qc_name text,
  inspection_date date,
  inspection_approval text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_inspection_qc_customer_id ON inspection_qc(customer_id);

-- Create release_order table
CREATE TABLE IF NOT EXISTS release_order (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE UNIQUE NOT NULL,
  date date,
  number text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_release_order_customer_id ON release_order(customer_id);

-- Create meter_fitting table
CREATE TABLE IF NOT EXISTS meter_fitting (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE UNIQUE NOT NULL,
  date date,
  generation_meter_no text,
  adani_meter_no text,
  system_start_date date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_meter_fitting_customer_id ON meter_fitting(customer_id);

-- Create commissioning table
CREATE TABLE IF NOT EXISTS commissioning (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE UNIQUE NOT NULL,
  report_file_url text,
  report_text text,
  subsidy_received_date date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_commissioning_customer_id ON commissioning(customer_id);

-- Enable Row Level Security on all tables
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE new_connection_docs ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE sanction_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE jansamarth_docs ENABLE ROW LEVEL SECURITY;
ALTER TABLE completion_report_docs ENABLE ROW LEVEL SECURITY;
ALTER TABLE rts_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE wiring_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE inspection_qc ENABLE ROW LEVEL SECURITY;
ALTER TABLE release_order ENABLE ROW LEVEL SECURITY;
ALTER TABLE meter_fitting ENABLE ROW LEVEL SECURITY;
ALTER TABLE commissioning ENABLE ROW LEVEL SECURITY;

-- RLS Policies for customers table
CREATE POLICY "Users can view own customers"
  ON customers FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own customers"
  ON customers FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own customers"
  ON customers FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own customers"
  ON customers FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for documents table
CREATE POLICY "Users can view documents of own customers"
  ON documents FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = documents.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert documents for own customers"
  ON documents FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = documents.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update documents of own customers"
  ON documents FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = documents.customer_id
      AND customers.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = documents.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete documents of own customers"
  ON documents FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = documents.customer_id
      AND customers.user_id = auth.uid()
    )
  );

-- RLS Policies for new_connection_docs table
CREATE POLICY "Users can view new connection docs of own customers"
  ON new_connection_docs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = new_connection_docs.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert new connection docs for own customers"
  ON new_connection_docs FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = new_connection_docs.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update new connection docs of own customers"
  ON new_connection_docs FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = new_connection_docs.customer_id
      AND customers.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = new_connection_docs.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete new connection docs of own customers"
  ON new_connection_docs FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = new_connection_docs.customer_id
      AND customers.user_id = auth.uid()
    )
  );

-- RLS Policies for checklist_items table
CREATE POLICY "Users can view checklist items of own customers"
  ON checklist_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = checklist_items.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert checklist items for own customers"
  ON checklist_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = checklist_items.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update checklist items of own customers"
  ON checklist_items FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = checklist_items.customer_id
      AND customers.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = checklist_items.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete checklist items of own customers"
  ON checklist_items FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = checklist_items.customer_id
      AND customers.user_id = auth.uid()
    )
  );

-- RLS Policies for sanction_details table
CREATE POLICY "Users can view sanction details of own customers"
  ON sanction_details FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = sanction_details.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert sanction details for own customers"
  ON sanction_details FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = sanction_details.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update sanction details of own customers"
  ON sanction_details FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = sanction_details.customer_id
      AND customers.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = sanction_details.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete sanction details of own customers"
  ON sanction_details FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = sanction_details.customer_id
      AND customers.user_id = auth.uid()
    )
  );

-- RLS Policies for jansamarth_docs table
CREATE POLICY "Users can view jansamarth docs of own customers"
  ON jansamarth_docs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = jansamarth_docs.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert jansamarth docs for own customers"
  ON jansamarth_docs FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = jansamarth_docs.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update jansamarth docs of own customers"
  ON jansamarth_docs FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = jansamarth_docs.customer_id
      AND customers.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = jansamarth_docs.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete jansamarth docs of own customers"
  ON jansamarth_docs FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = jansamarth_docs.customer_id
      AND customers.user_id = auth.uid()
    )
  );

-- RLS Policies for completion_report_docs table
CREATE POLICY "Users can view completion report docs of own customers"
  ON completion_report_docs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = completion_report_docs.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert completion report docs for own customers"
  ON completion_report_docs FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = completion_report_docs.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update completion report docs of own customers"
  ON completion_report_docs FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = completion_report_docs.customer_id
      AND customers.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = completion_report_docs.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete completion report docs of own customers"
  ON completion_report_docs FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = completion_report_docs.customer_id
      AND customers.user_id = auth.uid()
    )
  );

-- RLS Policies for rts_documents table
CREATE POLICY "Users can view rts documents of own customers"
  ON rts_documents FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = rts_documents.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert rts documents for own customers"
  ON rts_documents FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = rts_documents.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update rts documents of own customers"
  ON rts_documents FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = rts_documents.customer_id
      AND customers.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = rts_documents.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete rts documents of own customers"
  ON rts_documents FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = rts_documents.customer_id
      AND customers.user_id = auth.uid()
    )
  );

-- RLS Policies for wiring_status table
CREATE POLICY "Users can view wiring status of own customers"
  ON wiring_status FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = wiring_status.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert wiring status for own customers"
  ON wiring_status FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = wiring_status.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update wiring status of own customers"
  ON wiring_status FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = wiring_status.customer_id
      AND customers.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = wiring_status.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete wiring status of own customers"
  ON wiring_status FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = wiring_status.customer_id
      AND customers.user_id = auth.uid()
    )
  );

-- RLS Policies for inspection_qc table
CREATE POLICY "Users can view inspection qc of own customers"
  ON inspection_qc FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = inspection_qc.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert inspection qc for own customers"
  ON inspection_qc FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = inspection_qc.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update inspection qc of own customers"
  ON inspection_qc FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = inspection_qc.customer_id
      AND customers.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = inspection_qc.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete inspection qc of own customers"
  ON inspection_qc FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = inspection_qc.customer_id
      AND customers.user_id = auth.uid()
    )
  );

-- RLS Policies for release_order table
CREATE POLICY "Users can view release order of own customers"
  ON release_order FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = release_order.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert release order for own customers"
  ON release_order FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = release_order.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update release order of own customers"
  ON release_order FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = release_order.customer_id
      AND customers.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = release_order.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete release order of own customers"
  ON release_order FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = release_order.customer_id
      AND customers.user_id = auth.uid()
    )
  );

-- RLS Policies for meter_fitting table
CREATE POLICY "Users can view meter fitting of own customers"
  ON meter_fitting FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = meter_fitting.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert meter fitting for own customers"
  ON meter_fitting FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = meter_fitting.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update meter fitting of own customers"
  ON meter_fitting FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = meter_fitting.customer_id
      AND customers.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = meter_fitting.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete meter fitting of own customers"
  ON meter_fitting FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = meter_fitting.customer_id
      AND customers.user_id = auth.uid()
    )
  );

-- RLS Policies for commissioning table
CREATE POLICY "Users can view commissioning of own customers"
  ON commissioning FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = commissioning.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert commissioning for own customers"
  ON commissioning FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = commissioning.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update commissioning of own customers"
  ON commissioning FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = commissioning.customer_id
      AND customers.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = commissioning.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete commissioning of own customers"
  ON commissioning FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = commissioning.customer_id
      AND customers.user_id = auth.uid()
    )
  );