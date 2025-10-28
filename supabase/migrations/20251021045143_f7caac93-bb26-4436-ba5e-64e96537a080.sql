-- Create storage bucket for disease scan images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('disease-scans', 'disease-scans', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policies for disease scan images
CREATE POLICY "Users can upload their own disease scan images"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'disease-scans' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view their own disease scan images"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'disease-scans' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Anyone can view disease scan images"
ON storage.objects
FOR SELECT
USING (bucket_id = 'disease-scans');

CREATE POLICY "Users can delete their own disease scan images"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'disease-scans' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);