-- Seed: 30 Italian A1 words across themes

insert into words (word, translation_pt, gender, difficulty, cefr_level, tags, theme) values
  -- Bar/Café (theme: bar_cafe)
  ('caffè', 'café', 'm', 1, 'A1', ARRAY['substantivo', 'masculino', 'bar'], 'bar_cafe'),
  ('acqua', 'água', 'f', 1, 'A1', ARRAY['substantivo', 'feminino', 'bar'], 'bar_cafe'),
  ('cornetto', 'croissant', 'm', 1, 'A1', ARRAY['substantivo', 'masculino', 'bar', 'comida'], 'bar_cafe'),
  ('succo', 'suco', 'm', 1, 'A1', ARRAY['substantivo', 'masculino', 'bar', 'bebida'], 'bar_cafe'),

  -- Food (theme: food)
  ('pizza', 'pizza', 'f', 1, 'A1', ARRAY['substantivo', 'feminino', 'comida'], 'food'),
  ('pasta', 'macarrão', 'f', 1, 'A1', ARRAY['substantivo', 'feminino', 'comida'], 'food'),
  ('pane', 'pão', 'm', 1, 'A1', ARRAY['substantivo', 'masculino', 'comida'], 'food'),
  ('formaggio', 'queijo', 'm', 2, 'A1', ARRAY['substantivo', 'masculino', 'comida'], 'food'),
  ('frutta', 'fruta', 'f', 1, 'A1', ARRAY['substantivo', 'feminino', 'comida'], 'food'),
  ('vino', 'vinho', 'm', 1, 'A1', ARRAY['substantivo', 'masculino', 'bebida'], 'food'),

  -- Numbers/Time (theme: numbers_time)
  ('uno', 'um', null, 1, 'A1', ARRAY['número'], 'numbers_time'),
  ('due', 'dois', null, 1, 'A1', ARRAY['número'], 'numbers_time'),
  ('tre', 'três', null, 1, 'A1', ARRAY['número'], 'numbers_time'),
  ('oggi', 'hoje', null, 1, 'A1', ARRAY['tempo', 'advérbio'], 'numbers_time'),
  ('domani', 'amanhã', null, 1, 'A1', ARRAY['tempo', 'advérbio'], 'numbers_time'),

  -- Family (theme: family)
  ('madre', 'mãe', 'f', 1, 'A1', ARRAY['família', 'feminino'], 'family'),
  ('padre', 'pai', 'm', 1, 'A1', ARRAY['família', 'masculino'], 'family'),
  ('fratello', 'irmão', 'm', 1, 'A1', ARRAY['família', 'masculino'], 'family'),
  ('sorella', 'irmã', 'f', 1, 'A1', ARRAY['família', 'feminino'], 'family'),

  -- City/Directions (theme: city)
  ('via', 'rua', 'f', 1, 'A1', ARRAY['cidade', 'feminino'], 'city'),
  ('piazza', 'praça', 'f', 1, 'A1', ARRAY['cidade', 'feminino'], 'city'),
  ('destra', 'direita', 'f', 1, 'A1', ARRAY['direção', 'feminino'], 'city'),
  ('sinistra', 'esquerda', 'f', 1, 'A1', ARRAY['direção', 'feminino'], 'city'),

  -- Common verbs/phrases (theme: basics)
  ('grazie', 'obrigado/a', null, 1, 'A1', ARRAY['saudação', 'educação'], 'basics'),
  ('prego', 'de nada', null, 1, 'A1', ARRAY['saudação', 'educação'], 'basics'),
  ('ciao', 'oi / tchau', null, 1, 'A1', ARRAY['saudação'], 'basics'),
  ('arrivederci', 'até logo', null, 1, 'A1', ARRAY['saudação', 'despedida'], 'basics'),
  ('sì', 'sim', null, 1, 'A1', ARRAY['básico'], 'basics'),
  ('no', 'não', null, 1, 'A1', ARRAY['básico'], 'basics'),
  ('bello', 'bonito/belo', null, 1, 'A1', ARRAY['adjetivo'], 'basics');

-- Sample grammar lessons (A1)
insert into grammar_lessons (title, cefr_level, order_in_level, rule_text, examples, related_tags) values
  (
    'Artigos Definidos: il, la, lo, i, le, gli',
    'A1', 1,
    'O italiano usa artigos diferentes dependendo do gênero e do número do substantivo, e da letra inicial. Masculino singular: "il" (consoante), "lo" (s+consoante, z, gn), "l''" (vogal). Feminino singular: "la" (consoante), "l''" (vogal). Plural: "i" / "gli" (masculino), "le" (feminino).',
    '[{"italian": "il caffè", "portuguese": "o café"}, {"italian": "la pizza", "portuguese": "a pizza"}, {"italian": "lo studente", "portuguese": "o estudante"}, {"italian": "i libri", "portuguese": "os livros"}]',
    ARRAY['artigo', 'gênero', 'número']
  ),
  (
    'Gênero dos Substantivos',
    'A1', 2,
    'Em italiano, todos os substantivos têm gênero: masculino ou feminino. Regra geral: substantivos terminados em -o são masculinos; terminados em -a são femininos. Exceções existem — aprenda com os artigos.',
    '[{"italian": "il libro (m)", "portuguese": "o livro"}, {"italian": "la casa (f)", "portuguese": "a casa"}, {"italian": "il problema (m)", "portuguese": "o problema (exceção!)"}]',
    ARRAY['gênero', 'substantivo']
  ),
  (
    'Pronomes Pessoais',
    'A1', 3,
    'Os pronomes pessoais em italiano são: io (eu), tu (você/tu), lui/lei (ele/ela), noi (nós), voi (vocês), loro (eles/elas). "Lei" (maiúsculo) é a forma formal de "você".',
    '[{"italian": "Io parlo italiano.", "portuguese": "Eu falo italiano."}, {"italian": "Tu parli bene!", "portuguese": "Você fala bem!"}, {"italian": "Lei è italiana?", "portuguese": "A senhora é italiana?"}]',
    ARRAY['pronome', 'formal', 'informal']
  );
