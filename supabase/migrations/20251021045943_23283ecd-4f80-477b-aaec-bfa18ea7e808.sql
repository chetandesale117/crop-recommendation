-- Add crops_grown column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS crops_grown TEXT[];

COMMENT ON COLUMN public.profiles.crops_grown IS 'Array of crops that the farmer grows';