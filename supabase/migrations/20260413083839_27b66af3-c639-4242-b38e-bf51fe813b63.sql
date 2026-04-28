
-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  display_name TEXT,
  avatar_url TEXT,
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'family')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Vault items table
CREATE TABLE public.vault_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  category TEXT NOT NULL,
  label TEXT NOT NULL,
  username TEXT DEFAULT '',
  password TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  value TEXT DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.vault_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own vault items" ON public.vault_items FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own vault items" ON public.vault_items FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own vault items" ON public.vault_items FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own vault items" ON public.vault_items FOR DELETE USING (auth.uid() = user_id);
CREATE TRIGGER update_vault_items_updated_at BEFORE UPDATE ON public.vault_items FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Trusted people table
CREATE TABLE public.trusted_people (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  relationship TEXT NOT NULL,
  access_level TEXT NOT NULL,
  suspended BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.trusted_people ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own trusted people" ON public.trusted_people FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own trusted people" ON public.trusted_people FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own trusted people" ON public.trusted_people FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own trusted people" ON public.trusted_people FOR DELETE USING (auth.uid() = user_id);
CREATE TRIGGER update_trusted_people_updated_at BEFORE UPDATE ON public.trusted_people FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Sealed messages table
CREATE TABLE public.sealed_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  to_name TEXT NOT NULL,
  to_email TEXT NOT NULL,
  body TEXT NOT NULL,
  trigger_type TEXT NOT NULL DEFAULT 'death' CHECK (trigger_type IN ('death', 'date')),
  trigger_date TIMESTAMP WITH TIME ZONE,
  status TEXT NOT NULL DEFAULT 'sealed' CHECK (status IN ('sealed', 'delivered')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.sealed_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own messages" ON public.sealed_messages FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own messages" ON public.sealed_messages FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own messages" ON public.sealed_messages FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own messages" ON public.sealed_messages FOR DELETE USING (auth.uid() = user_id);
CREATE TRIGGER update_sealed_messages_updated_at BEFORE UPDATE ON public.sealed_messages FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Assets table
CREATE TABLE public.assets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL,
  label TEXT NOT NULL,
  estimated_value TEXT DEFAULT '',
  details TEXT DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.assets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own assets" ON public.assets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own assets" ON public.assets FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own assets" ON public.assets FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own assets" ON public.assets FOR DELETE USING (auth.uid() = user_id);
CREATE TRIGGER update_assets_updated_at BEFORE UPDATE ON public.assets FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Check-in data table
CREATE TABLE public.checkin_data (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  last_checkin TIMESTAMP WITH TIME ZONE,
  next_checkin TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.checkin_data ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own checkin" ON public.checkin_data FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own checkin" ON public.checkin_data FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own checkin" ON public.checkin_data FOR UPDATE USING (auth.uid() = user_id);
CREATE TRIGGER update_checkin_data_updated_at BEFORE UPDATE ON public.checkin_data FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
