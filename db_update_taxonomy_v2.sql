-- Update Categories and Tags based on user request

-- 1. Insert Categories
INSERT INTO public.categories (name, slug) VALUES
('General', 'general'),
('Tecnología y Programación', 'tecnologia-y-programacion'),
('Educación y Aprendizaje', 'educacion-y-aprendizaje'),
('Creatividad y Arte', 'creatividad-y-arte'),
('Salud y Bienestar', 'salud-y-bienestar'),
('Viajes y Experiencias', 'viajes-y-experiencias'),
('Emprendimiento y Negocios', 'emprendimiento-y-negocios'),
('Actualidad y Tendencias', 'actualidad-y-tendencias'),
('Proyectos Personales', 'proyectos-personales'),
('Vida y Reflexiones', 'vida-y-reflexiones')
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name;

-- 2. Insert Tags (Flattened list)
INSERT INTO public.tags (name, slug) VALUES
-- Generales
('Inspiración', 'inspiracion'),
('Reflexión', 'reflexion'),
('Consejos', 'consejos'),
('Aprendizaje', 'aprendizaje'),
('Motivación', 'motivacion'),
('Productividad', 'productividad'),
('Creatividad', 'creatividad'),
('Opinión', 'opinion'),
('Reseña', 'resena'),
('Guía', 'guia'),

-- Tecnología y programación
('JavaScript', 'javascript'),
('React', 'react'),
('Supabase', 'supabase'),
('Python', 'python'),
('Arduino', 'arduino'),
('Ciberseguridad', 'ciberseguridad'),
('Inteligencia Artificial', 'inteligencia-artificial'),
('Machine Learning', 'machine-learning'),
('Nube', 'nube'),
('Bases de Datos', 'bases-de-datos'),
('Programación', 'programacion'),
('DevOps', 'devops'),
('Frontend', 'frontend'),
('Backend', 'backend'),
('Fullstack', 'fullstack'),
('Proyectos', 'proyectos'),

-- Educación y aprendizaje
('Tutorial', 'tutorial'),
('Paso a Paso', 'paso-a-paso'),
('Ejercicios', 'ejercicios'),
('Recursos', 'recursos'),
('Estudio', 'estudio'),
('Matemáticas', 'matematicas'),
('Electrónica', 'electronica'),
('Ingeniería', 'ingenieria'),
('Universidad', 'universidad'),

-- Creatividad y Arte
('Diseño', 'diseno'),
('Fotografía', 'fotografia'),
('Ilustración', 'ilustracion'),
('Dibujo', 'dibujo'),
('Música', 'musica'),
('Cine', 'cine'),
('Escritura', 'escritura'),

-- Salud y bienestar
('Salud', 'salud'),
('Nutrición', 'nutricion'),
('Ejercicio', 'ejercicio'),
('Bienestar', 'bienestar'),
('Meditación', 'meditacion'),
('Hábitos', 'habitos'),

-- Viajes y experiencias
('Viajes', 'viajes'),
('Aventura', 'aventura'),
('Cultura', 'cultura'),
('Destinos', 'destinos'),
('Recomendaciones', 'recomendaciones'),

-- Emprendimiento y negocios
('Emprendimiento', 'emprendimiento'),
('Startup', 'startup'),
('Finanzas', 'finanzas'),
('Marketing', 'marketing'),
('Liderazgo', 'liderazgo'),

-- Actualidad y tendencias
('Noticias', 'noticias'),
('Tendencias', 'tendencias'),
('Análisis', 'analisis'),
('Opinión Personal', 'opinion-personal'),

-- Proyectos personales
('Proyecto Personal', 'proyecto-personal'),
('Hackathon', 'hackathon'),
('Supabase Project', 'supabase-project'),
('Portafolio', 'portafolio'),
('Prototipo', 'prototipo'),

-- Personal / Mixto
('Día a Día', 'dia-a-dia'),
('Pensamientos', 'pensamientos'),
('Reflexiones Personales', 'reflexiones-personales'),
('Vida', 'vida'),
('Anécdotas', 'anecdotas'),
('Aprendizaje del Día', 'aprendizaje-del-dia')

ON CONFLICT (slug) DO NOTHING;
