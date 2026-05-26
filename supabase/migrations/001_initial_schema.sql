-- Vita Italiana — Initial Schema

create extension if not exists "uuid-ossp";

-- Words
create table words (
  id              uuid primary key default uuid_generate_v4(),
  word            text not null,
  translation_pt  text not null,
  audio_url       text,
  image_url       text,
  gender          text check (gender in ('m', 'f')),
  difficulty      int not null check (difficulty between 1 and 3),
  cefr_level      text not null default 'A1',
  tags            text[] not null default '{}',
  theme           text not null,
  created_at      timestamptz not null default now()
);

-- Exercises
create table exercises (
  id          uuid primary key default uuid_generate_v4(),
  word_id     uuid not null references words(id) on delete cascade,
  angle       int not null check (angle between 1 and 5),
  type        text not null check (type in ('flashcard', 'multichoice', 'fillblank', 'dialog')),
  content     jsonb not null,
  difficulty  int not null check (difficulty between 1 and 3)
);

create index exercises_word_id_idx on exercises(word_id);

-- User Word Progress
create table user_word_progress (
  id                  uuid primary key default uuid_generate_v4(),
  user_id             uuid not null references auth.users(id) on delete cascade,
  word_id             uuid not null references words(id) on delete cascade,
  ease_factor         float not null default 2.5,
  interval_days       int not null default 0,
  repetitions         int not null default 0,
  comprehension_score int not null default 0,
  angles_correct      int[] not null default '{}',
  last_response_ms    int not null default 0,
  next_review_at      timestamptz not null default now(),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  unique (user_id, word_id)
);

create index uwp_user_review_idx on user_word_progress(user_id, next_review_at);

-- User Responses
create table user_responses (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  exercise_id  uuid not null references exercises(id) on delete cascade,
  word_id      uuid not null references words(id) on delete cascade,
  is_correct   boolean not null,
  response_ms  int not null,
  error_type   text,
  session_id   uuid not null,
  created_at   timestamptz not null default now()
);

create index ur_user_idx on user_responses(user_id, created_at desc);

-- User Profiles
create table user_profiles (
  user_id           uuid primary key references auth.users(id) on delete cascade,
  daily_goal_min    int not null default 10,
  streak_days       int not null default 0,
  total_words       int not null default 0,
  last_session_at   timestamptz,
  notifications_on  boolean not null default true
);

-- Grammar Lessons
create table grammar_lessons (
  id              uuid primary key default uuid_generate_v4(),
  title           text not null,
  cefr_level      text not null default 'A1',
  order_in_level  int not null,
  rule_text       text not null,
  examples        jsonb not null default '[]',
  related_tags    text[] not null default '{}'
);

-- Dialogues
create table dialogues (
  id              uuid primary key default uuid_generate_v4(),
  title           text not null,
  context         text not null,
  turns           jsonb not null default '[]',
  required_words  uuid[] not null default '{}',
  theme           text not null
);

-- Row Level Security

alter table user_word_progress enable row level security;
alter table user_responses enable row level security;
alter table user_profiles enable row level security;
alter table words enable row level security;
alter table exercises enable row level security;
alter table grammar_lessons enable row level security;
alter table dialogues enable row level security;

-- Policies: user data
create policy "users own progress" on user_word_progress
  for all using (auth.uid() = user_id);

create policy "users own responses" on user_responses
  for all using (auth.uid() = user_id);

create policy "users own profiles" on user_profiles
  for all using (auth.uid() = user_id);

-- Policies: public content (authenticated read)
create policy "authenticated read words" on words
  for select to authenticated using (true);

create policy "authenticated read exercises" on exercises
  for select to authenticated using (true);

create policy "authenticated read grammar" on grammar_lessons
  for select to authenticated using (true);

create policy "authenticated read dialogues" on dialogues
  for select to authenticated using (true);

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into user_profiles (user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();
