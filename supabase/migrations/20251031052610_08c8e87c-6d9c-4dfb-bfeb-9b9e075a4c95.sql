-- Create table to store user chart customizations
CREATE TABLE public.chart_customizations (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email text NOT NULL,
  chart_type text NOT NULL,
  chart_data jsonb NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create unique constraint to ensure one customization per email per chart type
CREATE UNIQUE INDEX chart_customizations_email_chart_type_idx ON public.chart_customizations(email, chart_type);

-- Enable Row Level Security
ALTER TABLE public.chart_customizations ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (no auth required for this demo)
CREATE POLICY "Anyone can view customizations"
  ON public.chart_customizations
  FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert customizations"
  ON public.chart_customizations
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update their own customizations"
  ON public.chart_customizations
  FOR UPDATE
  USING (true);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_chart_customizations_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_chart_customizations_updated_at
  BEFORE UPDATE ON public.chart_customizations
  FOR EACH ROW
  EXECUTE FUNCTION public.update_chart_customizations_updated_at();