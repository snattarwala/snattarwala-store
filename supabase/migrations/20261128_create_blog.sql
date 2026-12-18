-- =====================================================================
-- SN AttarWala - Blog
--
-- Run this whole file ONCE in the Supabase dashboard:
--   SQL Editor -> New query -> paste -> Run
--
-- It is safe to run again: nothing is deleted or overwritten, and the
-- starter articles are only added while the blog table is empty.
-- It creates only new objects and does not change any existing table.
-- =====================================================================

create table if not exists public.sn_blog_posts (
  id               uuid primary key default gen_random_uuid(),
  title            text not null check (char_length(title) between 1 and 200),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category         text not null default '',
  excerpt          text not null default '',
  content          text not null default '',
  cover_image      text not null default '',
  cover_alt        text not null default '',
  author           text not null default 'SN AttarWala',
  tags             text[] not null default '{}',
  takeaways        text[] not null default '{}',
  faqs             jsonb not null default '[]'::jsonb,
  closing_text     text not null default '',
  cta_label        text not null default '',
  cta_link         text not null default '',
  seo_title        text not null default '',
  meta_description text not null default '',
  focus_keyword    text not null default '',
  read_minutes     integer check (read_minutes between 1 and 120),
  status           text not null default 'draft' check (status in ('draft', 'published')),
  published_at     timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint sn_blog_posts_published_has_date check (status = 'draft' or published_at is not null)
);

create index if not exists sn_blog_posts_live_idx on public.sn_blog_posts (status, published_at);

create table if not exists public.sn_blog_settings (
  id              integer primary key default 1 check (id = 1),
  banner_image    text not null default '',
  banner_eyebrow  text not null default '',
  banner_title    text not null default '',
  banner_subtitle text not null default '',
  list_heading    text not null default '',
  sort_order      text not null default 'oldest' check (sort_order in ('oldest', 'newest')),
  updated_at      timestamptz not null default now()
);

create or replace function public.sn_blog_touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists sn_blog_posts_touch on public.sn_blog_posts;
create trigger sn_blog_posts_touch before update on public.sn_blog_posts
  for each row execute function public.sn_blog_touch_updated_at();

drop trigger if exists sn_blog_settings_touch on public.sn_blog_settings;
create trigger sn_blog_settings_touch before update on public.sn_blog_settings
  for each row execute function public.sn_blog_touch_updated_at();

-- Who may manage the blog: the same roles that may open the admin panel.
create or replace function public.sn_is_blog_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where profiles.id = auth.uid()
      and profiles.role::text in ('admin', 'store_manager')
  );
$$;

grant execute on function public.sn_is_blog_admin() to anon, authenticated;

-- Security: visitors can only read articles that are live; only admins can write.
alter table public.sn_blog_posts enable row level security;
alter table public.sn_blog_settings enable row level security;

grant select on public.sn_blog_posts, public.sn_blog_settings to anon, authenticated;
grant insert, update, delete on public.sn_blog_posts, public.sn_blog_settings to authenticated;

drop policy if exists "sn blog: read live posts" on public.sn_blog_posts;
create policy "sn blog: read live posts" on public.sn_blog_posts for select
  using ((status = 'published' and published_at <= now()) or public.sn_is_blog_admin());

drop policy if exists "sn blog: admins add posts" on public.sn_blog_posts;
create policy "sn blog: admins add posts" on public.sn_blog_posts for insert to authenticated
  with check (public.sn_is_blog_admin());

drop policy if exists "sn blog: admins edit posts" on public.sn_blog_posts;
create policy "sn blog: admins edit posts" on public.sn_blog_posts for update to authenticated
  using (public.sn_is_blog_admin()) with check (public.sn_is_blog_admin());

drop policy if exists "sn blog: admins delete posts" on public.sn_blog_posts;
create policy "sn blog: admins delete posts" on public.sn_blog_posts for delete to authenticated
  using (public.sn_is_blog_admin());

drop policy if exists "sn blog: read settings" on public.sn_blog_settings;
create policy "sn blog: read settings" on public.sn_blog_settings for select using (true);

drop policy if exists "sn blog: admins add settings" on public.sn_blog_settings;
create policy "sn blog: admins add settings" on public.sn_blog_settings for insert to authenticated
  with check (public.sn_is_blog_admin());

drop policy if exists "sn blog: admins edit settings" on public.sn_blog_settings;
create policy "sn blog: admins edit settings" on public.sn_blog_settings for update to authenticated
  using (public.sn_is_blog_admin()) with check (public.sn_is_blog_admin());

-- Image uploads (public to view, admins only to upload, 5 MB limit).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('sn-blog-images', 'sn-blog-images', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'])
on conflict (id) do nothing;

drop policy if exists "sn blog: view images" on storage.objects;
create policy "sn blog: view images" on storage.objects for select
  using (bucket_id = 'sn-blog-images');

drop policy if exists "sn blog: admins upload images" on storage.objects;
create policy "sn blog: admins upload images" on storage.objects for insert to authenticated
  with check (bucket_id = 'sn-blog-images' and public.sn_is_blog_admin());

drop policy if exists "sn blog: admins replace images" on storage.objects;
create policy "sn blog: admins replace images" on storage.objects for update to authenticated
  using (bucket_id = 'sn-blog-images' and public.sn_is_blog_admin())
  with check (bucket_id = 'sn-blog-images' and public.sn_is_blog_admin());

drop policy if exists "sn blog: admins delete images" on storage.objects;
create policy "sn blog: admins delete images" on storage.objects for delete to authenticated
  using (bucket_id = 'sn-blog-images' and public.sn_is_blog_admin());

-- Blog page banner and headings (editable later in Admin -> Blog Posts -> Page Settings).

insert into public.sn_blog_settings (id, banner_image, banner_eyebrow, banner_title, banner_subtitle, list_heading, sort_order)
values (1, $sn$/hero-poster.webp$sn$, $sn$The SN AttarWala Journal$sn$, $sn$Stories of Fragrance$sn$, $sn$Guides, care tips and heritage stories from our attar house on Mohd Ali Road, Mumbai.$sn$, $sn$Stay Updated With Our Latest Insights$sn$, $sn$oldest$sn$)
on conflict (id) do nothing;

-- The 12 articles from "SN AttarWala - 12 Blog Articles", with the publish times from that file.
-- An article becomes visible to visitors automatically once its publish time arrives.
insert into public.sn_blog_posts (title, slug, category, excerpt, content, cover_image, cover_alt, author, tags, takeaways, faqs, closing_text, cta_label, cta_link, seo_title, meta_description, focus_keyword, status, published_at)
select * from (values
(
  $sn$Attar vs Perfume: What Is the Difference?$sn$,
  $sn$attar-vs-perfume-difference$sn$,
  $sn$Attar Guide$sn$,
  $sn$Walk into any fragrance shop and you will see two kinds of bottles: spray perfumes and small glass vials of attar. Both smell beautiful, but they are made...$sn$,
  $sn$Walk into any fragrance shop and you will see two kinds of bottles: spray perfumes and small glass vials of attar. Both smell beautiful, but they are made differently, applied differently and behave differently on your skin. Here is a simple guide to help you choose.

> Attar sits close to the skin; perfume fills the room. Neither is better, they simply do different jobs.

## What is attar?

Attar (also written ittar or itr) is a natural perfume oil. In the traditional method, flowers, herbs, spices or woods are distilled in copper vessels and the fragrance is collected in a base of sandalwood oil. Traditional attar contains no alcohol.

Because it is oil-based, attar is applied in tiny amounts. It does not evaporate quickly the way a spray does, so the scent develops slowly on your skin.

## What is perfume?

Spray perfume is made by dissolving fragrance oils in alcohol. The alcohol carries the scent into the air as a fine mist and then evaporates. The share of fragrance oil is what separates eau de toilette, eau de parfum and parfum: the higher the share, the richer and longer-lasting the scent tends to be.

## The main differences

- Base: attar sits in an oil base such as sandalwood. Perfume is mostly alcohol.
- Application: attar is dabbed on skin in tiny amounts. Perfume is sprayed.
- Projection: attar usually stays closer to the skin. A spray usually travels further from the wearer, especially in the first hour.
- Development: attar changes slowly on warm skin over several hours. A spray has a sharper opening that settles as the alcohol evaporates.
- Cost: attar is priced by the millilitre and a little goes a long way. Rare oils such as oud and rose cost more.

## Which one should you choose?

Choose attar if you like a soft, personal scent, prefer alcohol-free fragrance, or enjoy traditional perfumery. Choose spray perfume if you want a scent that fills the air quickly and a bottle that is easy to use in a hurry.

Many people keep both: attar for daily wear and special occasions, spray for travel and the gym bag.

The best test is simple. Put each one on your skin and wait twenty minutes. Fragrance smells different on every person.$sn$,
  $sn$/categories/attars.jpg$sn$,
  $sn$Bottle of SN AttarWala royal attar on a marble stand$sn$,
  $sn$SN AttarWala$sn$,
  array[$sn$attar$sn$, $sn$perfume$sn$, $sn$basics$sn$]::text[],
  array[$sn$Attar is an oil, usually in a sandalwood base, with no alcohol.$sn$, $sn$Perfume is fragrance oil dissolved in alcohol and sprayed.$sn$, $sn$Attar stays closer to the skin and changes slowly over hours.$sn$, $sn$Try both on your skin and wait twenty minutes before deciding.$sn$]::text[],
  $sn$[{"question": "Is attar stronger than perfume?", "answer": "Attar is more concentrated, but it sits closer to the skin, so it usually projects less than a spray. How strong it smells depends on the oil and on your skin."}, {"question": "Can I wear attar every day?", "answer": "Yes. Use a very small amount. One dab on each wrist or one behind the ear is usually enough."}]$sn$::jsonb,
  $sn$Browse our attar collection at snattarwala.in, or visit us on Mohd Ali Road, Mumbai. Not sure what to pick? Tell us who it is for and the occasion, and we will help you choose.$sn$,
  $sn$Shop Attars$sn$,
  $sn$/shop?category=attars$sn$,
  $sn$Attar vs Perfume: Key Differences Explained$sn$,
  $sn$Attar or perfume? Learn how each is made, how it behaves on skin, how long it lasts and which one suits you. A simple guide from SN AttarWala.$sn$,
  $sn$attar vs perfume$sn$,
  $sn$published$sn$,
  $sn$2026-11-28T10:00:00+05:30$sn$::timestamptz
),
(
  $sn$How to Apply Attar So It Lasts All Day$sn$,
  $sn$how-to-apply-attar$sn$,
  $sn$How To$sn$,
  $sn$Attar is concentrated, so the way you apply it matters more than how much you use. A few simple habits can make the difference between a scent that disappears in an...$sn$,
  $sn$Attar is concentrated, so the way you apply it matters more than how much you use. A few simple habits can make the difference between a scent that disappears in an hour and one that stays with you through the day.

> Less is more. Dab, do not rub.

## Start with clean, lightly moisturised skin

Scent clings better to skin that is not dry. After a bath, apply a thin layer of unscented moisturiser, let it sink in, and then apply your attar.

## Where to apply it

- Inner wrists
- Behind the ears
- Sides of the neck
- Inner elbows
- Optional: a tiny dab on the collar or inner edge of a scarf

These are warm spots where blood flows close to the surface. Warmth helps the oil open up and release its fragrance slowly.

## How much to use

Less is more. Touch the glass stopper or a cotton swab to the bottle and dab once on each spot. For strong oils such as oud, one dab on each wrist is plenty.

Dab, do not rub. Rubbing your wrists together can crush the delicate top notes and make the scent fade faster.

## A word about clothes

Attar is an oil, so it can leave a mark on silk and light fabrics. Test on a hidden corner first, or apply it on skin only. If you want to scent clothing, use a very small amount on the inside of the fabric.

## Common mistakes to avoid

- Applying too much: it can become overpowering and hide the scent's character.
- Applying on dry skin: the oil disappears faster.
- Mixing too many scents at once: let one attar speak at a time.
- Leaving the bottle open or in the sun: heat and air spoil the oil.

## When to reapply

If the scent has faded by the evening, add one more small dab. Attar develops slowly, so wait at least twenty minutes before deciding whether you need more.$sn$,
  $sn$/hero-poster.webp$sn$,
  $sn$SN AttarWala attar and bakhoor bottles on a display stand$sn$,
  $sn$SN AttarWala$sn$,
  array[$sn$attar$sn$, $sn$application$sn$, $sn$tips$sn$]::text[],
  array[$sn$Apply on clean, lightly moisturised skin.$sn$, $sn$Dab warm spots such as wrists, neck and behind the ears.$sn$, $sn$One small dab is enough, and do not rub.$sn$, $sn$Test fabrics first, because oil can leave a mark.$sn$]::text[],
  $sn$[{"question": "Is attar safe for the skin?", "answer": "Most people wear attar without any problem, but any fragrance can irritate sensitive skin. Do a patch test on your inner forearm first and wait a day before wearing it widely."}, {"question": "Can I apply attar on my hair?", "answer": "A very small amount on the ends of the hair is fine for some people, but oils can make hair look greasy. Start with skin, and be careful around the scalp."}]$sn$::jsonb,
  $sn$Browse our attar collection at snattarwala.in, or visit us on Mohd Ali Road, Mumbai. Not sure what to pick? Tell us who it is for and the occasion, and we will help you choose.$sn$,
  $sn$Shop Attars$sn$,
  $sn$/shop?category=attars$sn$,
  $sn$How to Apply Attar So It Lasts All Day$sn$,
  $sn$Simple steps to apply attar the right way: where to dab, how much to use, what to avoid and how to make the scent last. Tips from SN AttarWala.$sn$,
  $sn$how to apply attar$sn$,
  $sn$published$sn$,
  $sn$2026-11-28T11:30:00+05:30$sn$::timestamptz
),
(
  $sn$Kannauj Attar: The Story Behind India's Perfume Capital$sn$,
  $sn$kannauj-attar-story$sn$,
  $sn$Heritage$sn$,
  $sn$Kannauj, a town in Uttar Pradesh, is often called the perfume capital of India. For centuries its distillers have turned flowers, herbs and earth into attar. If you...$sn$,
  $sn$Kannauj, a town in Uttar Pradesh, is often called the perfume capital of India. For centuries its distillers have turned flowers, herbs and earth into attar. If you have ever wondered how a field of roses becomes a few drops of oil, here is the story.

> Attar is a product you should be able to understand before you buy it.

## The traditional method

The classic Kannauj method uses two vessels. A large copper pot called a deg is filled with flowers or other raw material and water, and heated over a slow fire. The vapour travels through a bamboo pipe into a second vessel called a bhapka, which holds sandalwood oil.

As the vapour cools, the fragrance dissolves into the sandalwood oil. The process can take many hours for a single batch, and the oil is often left to mature before it is sold.

## What goes into it

- Flowers such as rose, jasmine (mogra) and kewda
- Herbs and roots such as vetiver (khus)
- Baked clay, which gives the earthy mitti attar
- Woods and resins, with sandalwood as the traditional base

## Why it takes so long

Fresh flowers must be distilled soon after they are picked, so the work follows the seasons. The slow method gives a rounder, softer scent than quick industrial processes, but it also means each batch is small. That is one reason genuine attars cost more than ordinary perfumes.

## What to ask when you buy

- What is the base: sandalwood oil or another carrier?
- How is it made, and where does it come from?
- What is the price per millilitre?
- Can I test it on my skin first?

A good seller will answer these questions plainly. Attar is a product you should be able to understand before you buy it.$sn$,
  $sn$/products/khmrah-attar.jpg$sn$,
  $sn$Ornate attar bottle beside cinnamon sticks and a lamp$sn$,
  $sn$SN AttarWala$sn$,
  array[$sn$kannauj$sn$, $sn$heritage$sn$, $sn$distillation$sn$]::text[],
  array[$sn$Kannauj in Uttar Pradesh is often called India's perfume capital.$sn$, $sn$Vapour from a copper deg collects in sandalwood oil in the bhapka.$sn$, $sn$Slow, small batches are one reason genuine attars cost more.$sn$, $sn$Ask about the base, the origin and the price per millilitre.$sn$]::text[],
  $sn$[{"question": "Is all attar from Kannauj?", "answer": "No. Attar is made in several places. Kannauj is simply the best-known centre of the craft in India."}, {"question": "Why is sandalwood used as the base?", "answer": "Sandalwood oil holds fragrance well, has a soft scent of its own and does not evaporate quickly, which suits a slow-developing perfume."}]$sn$::jsonb,
  $sn$Browse our attar collection at snattarwala.in, or visit us on Mohd Ali Road, Mumbai. Not sure what to pick? Tell us who it is for and the occasion, and we will help you choose.$sn$,
  $sn$Shop Attars$sn$,
  $sn$/shop?category=attars$sn$,
  $sn$Kannauj Attar: How India's Perfume Capital Works$sn$,
  $sn$Discover how Kannauj attar is made with copper stills and sandalwood oil, and what to ask when you buy. A short guide from SN AttarWala.$sn$,
  $sn$kannauj attar$sn$,
  $sn$published$sn$,
  $sn$2026-11-28T13:00:00+05:30$sn$::timestamptz
),
(
  $sn$Best Attars for Summer$sn$,
  $sn$best-attars-for-summer$sn$,
  $sn$Seasonal Picks$sn$,
  $sn$Heavy, warm scents can feel too much in the heat. The good news is that attar has plenty of light, green and floral options that feel fresh on a summer day. Here...$sn$,
  $sn$Heavy, warm scents can feel too much in the heat. The good news is that attar has plenty of light, green and floral options that feel fresh on a summer day. Here are six that people often reach for when the weather turns hot.

> Heat makes scent travel further, so use less than you would in winter.

## 1. Khus (vetiver)

Earthy, green and slightly smoky. Khus is often described as cool and calming, which is why it is a favourite for summer.

## 2. Mitti (baked clay)

The smell of the first rain on dry earth, captured in a bottle. It is soft, natural and unusual.

## 3. Kewda

A fresh, sweet floral note from the screwpine flower. Light but easy to notice.

## 4. Rose (gulab)

A classic that works in every season. Choose a soft rose rather than a deep, heavy blend for hot days.

## 5. Mogra (jasmine)

Rich and creamy. It is strong, so use a very small amount, and keep it for evenings.

## 6. Sandalwood (chandan)

Creamy, woody and gentle. It stays close to the skin and does not feel heavy in the heat.

## Tips for wearing attar in hot weather

- Use less than you would in winter. Heat makes scent travel further.
- Apply after a bath, on clean and cool skin.
- Keep the bottle away from sunlight and heat.
- Test before you buy. Descriptions like 'cool' or 'fresh' are personal, and every skin is different.$sn$,
  $sn$/images/unisex.png$sn$,
  $sn$Clear perfume bottle on dark stone$sn$,
  $sn$SN AttarWala$sn$,
  array[$sn$summer$sn$, $sn$fresh$sn$, $sn$attar$sn$]::text[],
  array[$sn$Khus, mitti and kewda are fresh choices for hot days.$sn$, $sn$Choose a soft rose, and keep strong mogra for evenings.$sn$, $sn$Use less than in winter, because heat makes scent travel further.$sn$, $sn$Keep the bottle away from sunlight and heat.$sn$]::text[],
  $sn$[{"question": "Does attar melt or run in the heat?", "answer": "Attar thins slightly in warm weather, but it does not spoil if stored properly. Keep it in a cool, shaded place."}, {"question": "Can I wear oud in summer?", "answer": "You can, in a tiny amount and in the evening. For daytime, lighter scents such as khus and kewda are easier to wear."}]$sn$::jsonb,
  $sn$Browse our attar collection at snattarwala.in, or visit us on Mohd Ali Road, Mumbai. Not sure what to pick? Tell us who it is for and the occasion, and we will help you choose.$sn$,
  $sn$Shop Attars$sn$,
  $sn$/shop?category=attars$sn$,
  $sn$Best Attars for Summer: Fresh Picks to Try$sn$,
  $sn$Looking for a light, fresh fragrance for hot weather? These summer attars, from khus to mitti and kewda, are worth trying. Tips from SN AttarWala.$sn$,
  $sn$best attar for summer$sn$,
  $sn$published$sn$,
  $sn$2026-11-28T14:30:00+05:30$sn$::timestamptz
),
(
  $sn$Rose Attar: Types, Uses and How to Choose$sn$,
  $sn$rose-attar-guide$sn$,
  $sn$Attar Guide$sn$,
  $sn$Rose attar, also called gulab attar, is one of the oldest and most loved attars in India. It is soft, warm and instantly familiar. This guide explains what it is...$sn$,
  $sn$Rose attar, also called gulab attar, is one of the oldest and most loved attars in India. It is soft, warm and instantly familiar. This guide explains what it is, the main types and how to choose one you will enjoy wearing.

> A good rose attar smells like petals, not like sweet candy.

## How rose attar is made

Fresh rose petals, most often a fragrant damask-type rose, are distilled in copper vessels and the fragrance is captured in a sandalwood oil base. The flowers are picked early and processed quickly, because the scent fades fast once the petals wilt.

## Types of rose attar

- Classic gulab: a soft, sweet and natural rose.
- Rose with musk or amber: warmer, deeper and longer-lasting.
- Rose with oud: rich and dramatic, good for evenings and occasions.
- Ruh gulab: a more concentrated rose distillate that some sellers offer. It is usually costlier.

## How to wear it

Dab a little on the wrists and behind the ears. Rose attar is gentle enough for daytime and for office wear. A tiny dab on a cotton ball tucked in a drawer or wardrobe can also freshen the space.

## How to choose a good rose attar

- Test it on your skin and wait twenty minutes. A good rose attar smells like petals, not like sweet candy.
- Ask what the base is and how many millilitres are in the bottle.
- Compare the price per millilitre, not only the bottle price.
- If you are new to attar, start with a small bottle.$sn$,
  $sn$/images/for-her.png$sn$,
  $sn$Fragrance bottle surrounded by cream roses$sn$,
  $sn$SN AttarWala$sn$,
  array[$sn$rose$sn$, $sn$gulab$sn$, $sn$guide$sn$]::text[],
  array[$sn$Rose petals are distilled into a sandalwood oil base.$sn$, $sn$Types include classic gulab, rose with musk or amber, rose with oud and ruh gulab.$sn$, $sn$It is gentle enough for daytime and office wear.$sn$, $sn$Test on skin and compare the price per millilitre.$sn$]::text[],
  $sn$[{"question": "Is rose attar only for women?", "answer": "No. Fragrance has no gender. Many men wear rose attar, especially blended with musk or oud."}, {"question": "How long does rose attar last?", "answer": "It depends on the quality and on your skin. Most people notice it for several hours, with the scent growing softer over time."}]$sn$::jsonb,
  $sn$Browse our attar collection at snattarwala.in, or visit us on Mohd Ali Road, Mumbai. Not sure what to pick? Tell us who it is for and the occasion, and we will help you choose.$sn$,
  $sn$Shop Attars$sn$,
  $sn$/shop?category=attars$sn$,
  $sn$Rose Attar Guide: Types, Uses and How to Choose$sn$,
  $sn$Everything you need to know about rose attar: how it is made, the different types, how to wear it and how to choose a good one. By SN AttarWala.$sn$,
  $sn$rose attar$sn$,
  $sn$published$sn$,
  $sn$2026-11-28T16:00:00+05:30$sn$::timestamptz
),
(
  $sn$Oud (Agarwood) Attar Buying Guide$sn$,
  $sn$oud-attar-buying-guide$sn$,
  $sn$Buying Guide$sn$,
  $sn$Oud is the most prized material in perfumery, and one of the most confusing to buy. Prices vary wildly and the word is used loosely. This guide explains what oud is...$sn$,
  $sn$Oud is the most prized material in perfumery, and one of the most confusing to buy. Prices vary wildly and the word is used loosely. This guide explains what oud is and how to buy it with confidence.

> Good oud keeps developing.

## What is oud?

Oud, or agarwood, is a dark, resin-rich heartwood. It forms inside certain Aquilaria trees after the tree is infected by a mould and produces resin as a defence. Only a small share of trees develop good-quality resin, which is why the best oud is rare and expensive.

The scent is deep, sweet, woody and a little smoky, and it changes a great deal as it dries on the skin.

## Why prices vary so much

Pure oud oil from good wood costs a lot per millilitre. Many products sold as 'oud' are blends, or use synthetic fragrance to imitate the scent. These can still smell good, but they should be priced accordingly and described honestly.

## Questions to ask the seller

- Is this pure oud oil or a blend?
- Where does the wood come from? Sellers often mention Assam, Cambodia or Indonesia.
- What is the base?
- How many millilitres are in the bottle and what is the price per millilitre?
- Can I test it on my skin?

## How to test oud

Apply a very small dab on the wrist and do not judge it in the first minute. Wait twenty minutes, then wait again after an hour. Good oud keeps developing. If the scent does not change at all, it may be flat or simple.

## How to wear it

One dab on each wrist is usually enough. Oud suits evenings, cooler weather, weddings and festivals. It is strong, so save it for occasions rather than daily office wear.$sn$,
  $sn$/categories/perfumes.jpg$sn$,
  $sn$Purple oud bottle beside pieces of agarwood$sn$,
  $sn$SN AttarWala$sn$,
  array[$sn$oud$sn$, $sn$agarwood$sn$, $sn$buying$sn$]::text[],
  array[$sn$Oud is resin-rich heartwood from certain Aquilaria trees.$sn$, $sn$Many products sold as oud are blends or synthetic.$sn$, $sn$Ask whether it is pure oil or a blend, and what the base is.$sn$, $sn$Test for at least an hour, because good oud keeps developing.$sn$]::text[],
  $sn$[{"question": "Is oud attar suitable for beginners?", "answer": "Yes, but start with a blended or softer oud and a small bottle. Pure oud can feel intense at first."}, {"question": "Why does oud smell different on different people?", "answer": "Skin chemistry, warmth and diet all affect how a fragrance develops. That is why testing on your own skin matters."}]$sn$::jsonb,
  $sn$Browse our attar collection at snattarwala.in, or visit us on Mohd Ali Road, Mumbai. Not sure what to pick? Tell us who it is for and the occasion, and we will help you choose.$sn$,
  $sn$Shop Attars$sn$,
  $sn$/shop?category=attars$sn$,
  $sn$Oud Attar Buying Guide: What to Know Before You Buy$sn$,
  $sn$What is oud attar, why is it costly and how do you choose a genuine one? A clear buying guide with questions to ask the seller. By SN AttarWala.$sn$,
  $sn$oud attar$sn$,
  $sn$published$sn$,
  $sn$2026-11-28T17:30:00+05:30$sn$::timestamptz
),
(
  $sn$Alcohol-Free Perfume: Why People Choose Attar$sn$,
  $sn$alcohol-free-perfume-attar$sn$,
  $sn$Attar Guide$sn$,
  $sn$More and more people are looking for alcohol-free fragrance. Traditional attar is one of the oldest answers. Here is why people choose it, and what to check before...$sn$,
  $sn$More and more people are looking for alcohol-free fragrance. Traditional attar is one of the oldest answers. Here is why people choose it, and what to check before you buy.

> A tiny dab replaces many sprays.

## Why people choose alcohol-free fragrance

- Personal or religious preference. Many people choose alcohol-free fragrances for these reasons.
- Skin comfort. Some people find alcohol drying or sharp on their skin.
- A gentler scent. Without the quick burst of alcohol, the fragrance opens slowly and stays soft.
- Smaller quantity. A tiny dab replaces many sprays.

## How attar is alcohol-free

Traditional attar is made by distilling plants into sandalwood oil, with no alcohol added. The oil carries the scent and holds it on the skin for hours.

## What to check before you buy

The word 'attar' on a label does not guarantee a traditional product. Some modern oils use other carriers, and a few products blend alcohol into the formula. Ask the seller:

- What is the base of this attar?
- Does it contain any alcohol?
- Is there an ingredient list I can see?

## Tips for sensitive skin

Fragrance of any kind can irritate sensitive skin. Do a patch test on the inner forearm and wait a day. Apply on clothing edges or a scarf if skin is reactive, after testing the fabric first.$sn$,
  $sn$/products/white-oudh-attar.jpg$sn$,
  $sn$Golden attar bottle on a marble stand$sn$,
  $sn$SN AttarWala$sn$,
  array[$sn$alcohol-free$sn$, $sn$attar$sn$, $sn$skin$sn$]::text[],
  array[$sn$Traditional attar is distilled into sandalwood oil with no alcohol added.$sn$, $sn$The word attar on a label does not guarantee a traditional product.$sn$, $sn$Ask about the base, alcohol content and ingredients.$sn$, $sn$Patch test first if your skin is sensitive.$sn$]::text[],
  $sn$[{"question": "Is alcohol-free perfume weaker?", "answer": "Not necessarily. Attar is concentrated, but it stays closer to the skin than a spray, so it feels softer rather than weaker."}, {"question": "Can I layer attar with spray perfume?", "answer": "You can, but if you want to stay alcohol-free, wear attar on its own."}]$sn$::jsonb,
  $sn$Browse our attar collection at snattarwala.in, or visit us on Mohd Ali Road, Mumbai. Not sure what to pick? Tell us who it is for and the occasion, and we will help you choose.$sn$,
  $sn$Shop Attars$sn$,
  $sn$/shop?category=attars$sn$,
  $sn$Alcohol-Free Perfume: Why People Choose Attar$sn$,
  $sn$Why do people choose alcohol-free perfume? Learn how attar differs from spray fragrances and how to check that what you buy is alcohol-free. By SN AttarWala.$sn$,
  $sn$alcohol free perfume$sn$,
  $sn$published$sn$,
  $sn$2026-11-29T10:00:00+05:30$sn$::timestamptz
),
(
  $sn$How to Store Attar So It Stays Fresh$sn$,
  $sn$how-to-store-attar$sn$,
  $sn$How To$sn$,
  $sn$A good attar can last for years, and some even grow richer with age. But poor storage can flatten the scent in a few months. The rules are simple.$sn$,
  $sn$A good attar can last for years, and some even grow richer with age. But poor storage can flatten the scent in a few months. The rules are simple.

> A good attar can last for years, and some even grow richer with age.

## The three enemies: heat, light and air

Heat speeds up the chemical changes that dull a fragrance. Light, especially direct sunlight, can change the colour and scent. Air carries oxygen that slowly changes the oil, and every time you open the bottle some gets in.

## Where to store it

- A cool, dark drawer or cupboard.
- A box with a lid, away from windows.
- Not in the bathroom, where steam and temperature swings are constant.
- Not on a car dashboard or in a hot room.

## How to store it

- Keep the cap tight after every use.
- Store bottles upright to avoid leaks.
- Prefer glass. Strong oils can react with some plastics.
- Keep the original bottle. Do not decant unless you must, and use a clean glass vial if you do.
- Wipe the neck of the bottle to avoid residue building up.

## How long does attar last?

There is no fixed shelf life. Many attars, especially sandalwood-based and oud blends, can stay good for years when stored well. Some deepen and become smoother with time.

## Signs that attar has gone off

- The smell turns sour, flat or sharp.
- The oil becomes cloudy or has particles that were not there before.
- A big change in colour. Gradual darkening can be normal for some oils, but a sudden change is not.$sn$,
  $sn$/products/ameer-al-oudh-bakhoor.jpg$sn$,
  $sn$Amber bottle on a wooden stand in soft shade$sn$,
  $sn$SN AttarWala$sn$,
  array[$sn$storage$sn$, $sn$care$sn$, $sn$attar$sn$]::text[],
  array[$sn$Heat, light and air spoil attar.$sn$, $sn$Store it upright in a cool, dark place with the cap tight.$sn$, $sn$Avoid bathrooms, car dashboards and hot rooms.$sn$, $sn$A sour smell, cloudiness or sudden colour change are warning signs.$sn$]::text[],
  $sn$[{"question": "Should I keep attar in the fridge?", "answer": "It is not necessary. A cool, dark place at normal room temperature is enough. Avoid very cold storage, which can thicken some oils."}, {"question": "Can I carry attar while travelling?", "answer": "Yes. Use a small, well-sealed glass bottle and keep it in a padded pouch so it cannot leak or break."}]$sn$::jsonb,
  $sn$Browse our attar collection at snattarwala.in, or visit us on Mohd Ali Road, Mumbai. Not sure what to pick? Tell us who it is for and the occasion, and we will help you choose.$sn$,
  $sn$Shop Attars$sn$,
  $sn$/shop?category=attars$sn$,
  $sn$How to Store Attar So It Stays Fresh$sn$,
  $sn$Heat, light and air spoil attar. Learn how to store your attar bottles properly so the scent lasts for years. Simple tips from SN AttarWala.$sn$,
  $sn$how to store attar$sn$,
  $sn$published$sn$,
  $sn$2026-11-29T11:30:00+05:30$sn$::timestamptz
),
(
  $sn$Attar Gift Sets: How to Choose for Weddings and Festivals$sn$,
  $sn$attar-gift-set-guide$sn$,
  $sn$Gifting$sn$,
  $sn$Attar makes a thoughtful gift. It is small, lasting and rooted in tradition, and it suits almost every occasion. The challenge is choosing. Here is how to pick a...$sn$,
  $sn$Attar makes a thoughtful gift. It is small, lasting and rooted in tradition, and it suits almost every occasion. The challenge is choosing. Here is how to pick a gift that will be loved.

> Attar makes a thoughtful gift. It is small, lasting and rooted in tradition.

## Why attar makes a good gift

- It is personal without being too personal.
- It lasts, and a little goes a long way.
- It suits many cultures and occasions.
- It looks beautiful in small glass bottles.

## Choose by who it is for

- Elders: soft classics such as sandalwood, rose or khus.
- Young adults: fresh or sweet scents such as kewda, mogra or amber.
- Colleagues and clients: light, simple scents that most people enjoy.
- Couples: a pair of complementary scents, such as rose and sandalwood.

## Why a set of three works

If you are unsure of the person's taste, give a set of three small bottles: one floral, one woody and one earthy. It lets them explore and find a favourite.

## Practical tips

- Check the size in millilitres of each bottle.
- Avoid very strong scents such as pure oud for a first-time wearer.
- Ask if the set comes in a gift box.
- Add a small card explaining how to apply it.
- Order early for peak seasons such as Eid, Diwali and the wedding season.

## Occasions

Attar gifts work well for weddings, Eid, Diwali, anniversaries, housewarmings and corporate gifting. A matching set for the bride and groom's families is a lovely touch at weddings.$sn$,
  $sn$/products/prod-1794024160062-attarwala-one-million-perfume-triptych-3.png$sn$,
  $sn$SN AttarWala perfume bottle shown with its gift box$sn$,
  $sn$SN AttarWala$sn$,
  array[$sn$gifts$sn$, $sn$weddings$sn$, $sn$festivals$sn$]::text[],
  array[$sn$Choose scents by who the gift is for.$sn$, $sn$A set of three small bottles works when you are unsure.$sn$, $sn$Check bottle sizes and ask about a gift box.$sn$, $sn$Order early for Eid, Diwali and the wedding season.$sn$]::text[],
  $sn$[{"question": "What size should I choose for a gift?", "answer": "Small bottles of 3 ml to 12 ml are common for gifts and easy to try. Choose larger bottles only if you know the person wears attar daily."}, {"question": "Can I mix scents in one gift set?", "answer": "Yes. Contrasting scents in one set give the receiver a range to explore."}]$sn$::jsonb,
  $sn$Browse our attar collection at snattarwala.in, or visit us on Mohd Ali Road, Mumbai. Not sure what to pick? Tell us who it is for and the occasion, and we will help you choose.$sn$,
  $sn$Shop Attars$sn$,
  $sn$/shop?category=attars$sn$,
  $sn$Attar Gift Sets: How to Choose for Any Occasion$sn$,
  $sn$How to pick the right attar gift for weddings, Eid, Diwali or a housewarming. Simple tips on choosing scents, sizes and presentation. By SN AttarWala.$sn$,
  $sn$attar gift set$sn$,
  $sn$published$sn$,
  $sn$2026-11-29T13:00:00+05:30$sn$::timestamptz
),
(
  $sn$Best Attars for Men$sn$,
  $sn$best-attars-for-men$sn$,
  $sn$Top Picks$sn$,
  $sn$Fragrance has no gender, but certain scents are popular among men because of their woody, earthy and warm character. If you are choosing your first attar, or...$sn$,
  $sn$Fragrance has no gender, but certain scents are popular among men because of their woody, earthy and warm character. If you are choosing your first attar, or looking for a new one, these are good places to start.

> Fragrance has no gender.

## Popular attars for men

- Sandalwood (chandan): creamy, woody and calm. Easy for daily wear.
- Oud: deep, smoky and rich. A statement scent for evenings and occasions.
- Musk: soft, warm and skin-like.
- Amber: warm and slightly sweet, with a cosy feel.
- Khus (vetiver): earthy and green. A summer favourite.
- Shamama: a warm, spicy blend traditionally made in Kannauj, rich and layered.
- Mitti: the smell of rain on earth. Unusual and refreshing.

## Pick by occasion

- Office: sandalwood or a light musk.
- Evening out: amber or oud.
- Summer: khus or mitti.
- Weddings and festivals: shamama, oud or rose with oud.

## How much to wear

One dab on each wrist and one behind the ear is usually plenty. Stronger oils such as oud need even less. Dab, do not rub.

## How to choose yours

Try two or three on your skin and wait twenty minutes before deciding. Start with a small bottle. If you wear it for a week and still enjoy it, then buy a bigger one.$sn$,
  $sn$/images/for-him.png$sn$,
  $sn$Dark perfume bottle beside a wristwatch$sn$,
  $sn$SN AttarWala$sn$,
  array[$sn$men$sn$, $sn$oud$sn$, $sn$sandalwood$sn$]::text[],
  array[$sn$Sandalwood and light musk suit the office.$sn$, $sn$Amber or oud work well for evenings out.$sn$, $sn$Khus and mitti are good summer choices.$sn$, $sn$Try two or three on your skin before buying.$sn$]::text[],
  $sn$[{"question": "Which attar lasts the longest?", "answer": "Oud, sandalwood and amber-based attars tend to last longest, but it varies with skin type and quality."}, {"question": "Can men wear rose or floral attars?", "answer": "Of course. Rose, kewda and mogra are worn by many men, especially in the evening or at festivals."}]$sn$::jsonb,
  $sn$Browse our attar collection at snattarwala.in, or visit us on Mohd Ali Road, Mumbai. Not sure what to pick? Tell us who it is for and the occasion, and we will help you choose.$sn$,
  $sn$Shop Attars$sn$,
  $sn$/shop?category=attars$sn$,
  $sn$Best Attars for Men: Popular Picks by Occasion$sn$,
  $sn$Not sure which attar to wear? Here are popular attars for men, from sandalwood and musk to oud and shamama, with tips by occasion. By SN AttarWala.$sn$,
  $sn$best attar for men$sn$,
  $sn$published$sn$,
  $sn$2026-11-29T14:30:00+05:30$sn$::timestamptz
),
(
  $sn$Best Attars for Women$sn$,
  $sn$best-attars-for-women$sn$,
  $sn$Top Picks$sn$,
  $sn$Attar offers a wide range of scents, from soft florals to warm, sweet blends. There are no rules about who wears what, but these are popular choices among women and...$sn$,
  $sn$Attar offers a wide range of scents, from soft florals to warm, sweet blends. There are no rules about who wears what, but these are popular choices among women and a good place to begin.

> There are no rules about who wears what.

## Popular attars for women

- Rose (gulab): soft, classic and timeless.
- Mogra (jasmine): creamy and rich. Lovely in the evening.
- Chameli: a sweeter, lighter jasmine.
- Kewda: fresh, sweet and floral.
- Hina: warm, sweet and slightly earthy. Popular at weddings.
- Sandalwood (chandan): gentle, creamy and calming.
- Amber with vanilla notes: warm and comforting.

## Pick by occasion

- Everyday: sandalwood or light rose.
- Summer: kewda or chameli.
- Weddings and festivals: hina, mogra or rose with musk.
- Gifting: a set of three small bottles of different families.

## How to wear it

Dab on the wrists and behind the ears. A very small dab on the inside of a dupatta or scarf edge can add a gentle trail, but test the fabric first, because oil can mark delicate cloth.

## Choosing your first attar

Start with a small bottle of a scent you already enjoy, such as rose or jasmine. Try it on your skin for a day, then decide. Once you know what you like, explore blends with musk, amber or oud.$sn$,
  $sn$/products/sabaya-attar.jpg$sn$,
  $sn$Pink attar bottle among rose petals$sn$,
  $sn$SN AttarWala$sn$,
  array[$sn$women$sn$, $sn$floral$sn$, $sn$rose$sn$]::text[],
  array[$sn$Rose, mogra, chameli and kewda are popular florals.$sn$, $sn$Hina, mogra or rose with musk suit weddings and festivals.$sn$, $sn$Test fabric before dabbing a scarf or dupatta.$sn$, $sn$Start with a small bottle of a scent you already enjoy.$sn$]::text[],
  $sn$[{"question": "Is attar safe for daily use?", "answer": "For most people, yes, in small amounts. If you have sensitive skin, do a patch test first."}, {"question": "Can I wear more than one attar?", "answer": "You can layer a light floral over sandalwood, for example, but start with one at a time to learn what you like."}]$sn$::jsonb,
  $sn$Browse our attar collection at snattarwala.in, or visit us on Mohd Ali Road, Mumbai. Not sure what to pick? Tell us who it is for and the occasion, and we will help you choose.$sn$,
  $sn$Shop Attars$sn$,
  $sn$/shop?category=attars$sn$,
  $sn$Best Attars for Women: Popular Picks by Occasion$sn$,
  $sn$Looking for an attar to wear daily or for a wedding? Explore popular attars for women, from rose and mogra to hina and sandalwood. By SN AttarWala.$sn$,
  $sn$best attar for women$sn$,
  $sn$published$sn$,
  $sn$2026-11-29T16:00:00+05:30$sn$::timestamptz
),
(
  $sn$Shopping for Attar in Mumbai: A Mohd Ali Road Guide$sn$,
  $sn$attar-shopping-mohd-ali-road-mumbai$sn$,
  $sn$Shopping Guide$sn$,
  $sn$The Bhendi Bazaar area of south Mumbai, including Mohd Ali Road, is one of the city's best-known places to buy attar. The choice is large, the shops are busy and...$sn$,
  $sn$The Bhendi Bazaar area of south Mumbai, including Mohd Ali Road, is one of the city's best-known places to buy attar. The choice is large, the shops are busy and the prices vary. A little preparation will help you buy well.

> Take your time and do not buy under pressure.

## When to go

Weekday mornings and afternoons are calmer than evenings and weekends. The weeks around Ramzan and Eid are the busiest, with long crowds, so allow extra time or plan ahead.

## What to do before you go

- Decide who the attar is for and set a rough budget.
- Choose two or three scent families to try, such as rose, sandalwood or oud.
- Wear no other fragrance that day, so you can test cleanly.

## Five questions to ask in any shop

- What is the base of this attar?
- How many millilitres is the bottle, and what is the price per millilitre?
- How is it made, and where does it come from?
- Can I test it on my skin?
- What is your policy if the bottle is damaged or I want to exchange it?

## How to test and compare

Test no more than three scents on your wrists and arms, one on each spot. Wait twenty minutes before deciding. Compare the price per millilitre between shops rather than the bottle price. Take your time and do not buy under pressure.

## Browse online first

SN AttarWala is based on Mohd Ali Road, Mumbai, and you can also browse our range at snattarwala.in before you visit. Knowing what you like makes the visit faster.$sn$,
  $sn$/images/about.jpg$sn$,
  $sn$SN AttarWala shop counter in Mumbai lit up at night$sn$,
  $sn$SN AttarWala$sn$,
  array[$sn$mumbai$sn$, $sn$mohd ali road$sn$, $sn$shopping$sn$]::text[],
  array[$sn$Weekday mornings and afternoons are calmer.$sn$, $sn$Set a budget and pick two or three scent families first.$sn$, $sn$Ask about the base, size, source, testing and exchange policy.$sn$, $sn$Compare the price per millilitre and take your time.$sn$]::text[],
  $sn$[{"question": "Can I buy attar online instead?", "answer": "Yes, but if it is your first time, try a small bottle first, since you cannot test the scent through a screen."}, {"question": "How much should I spend on a first attar?", "answer": "Start with a small bottle in a price range you are comfortable with. A small bottle of a classic like sandalwood or rose is a good first step."}]$sn$::jsonb,
  $sn$Browse our attar collection at snattarwala.in, or visit us on Mohd Ali Road, Mumbai. Not sure what to pick? Tell us who it is for and the occasion, and we will help you choose.$sn$,
  $sn$Shop Attars$sn$,
  $sn$/shop?category=attars$sn$,
  $sn$Attar Shopping in Mumbai: Mohd Ali Road Guide$sn$,
  $sn$Planning to buy attar in Mumbai? A practical guide to shopping around Mohd Ali Road: when to go, what to ask and how to compare. By SN AttarWala.$sn$,
  $sn$attar shop mohd ali road mumbai$sn$,
  $sn$published$sn$,
  $sn$2026-11-29T17:30:00+05:30$sn$::timestamptz
)
) as seed (title, slug, category, excerpt, content, cover_image, cover_alt, author, tags, takeaways, faqs, closing_text, cta_label, cta_link, seo_title, meta_description, focus_keyword, status, published_at)
where not exists (select 1 from public.sn_blog_posts);

-- Make the new tables available to the website immediately.
notify pgrst, 'reload schema';
