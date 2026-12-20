# Sastra (សាស្ត្រា) — វេទិកាចែករំលែកមេរៀន ឯកសារ ព័ត៌មាន និងរូបភាព

គម្រោងនេះបង្កើតវេបសាយទស្សនាវដ្តីសិក្សា និងបណ្ណាល័យចំណេះដឹងពីរភាសា (**ខ្មែរ និង អង់គ្លេស**) ដែលមានរចនាប័ទ្មភ្លឺស្រឡះ បែបសិក្សា និងទស្សនាវដ្តី។ អ្នកទស្សនាអាចចូលអានមេរៀន ទាញយកឯកសារ អានព័ត៌មាន និងមើលកម្រងរូបភាពបានភ្លាមៗ ហើយអ្នកប្រើប្រាស់ទូទៅអាចចូលគណនី Google ដើម្បីចូលរួមបង្ហោះ កែប្រែ បញ្ចេញមតិ និងរក្សាទុកអត្ថបទដែលពេញចិត្ត។

---

## ការពិនិត្យ និងការសម្រេចចិត្តសំខាន់ៗ (User Review & Critical Decisions)

> [!IMPORTANT]
> ខាងក្រោមនេះជាចំណុចដែលអ្នកបានជ្រើសរើសរួចហើយ និងជម្រើសលំនាំដើម (default) មុនពេលចាប់ផ្តើមសរសេរកូដ។ ប្រសិនបើអ្នកចង់ប្តូរឈ្មោះវេបសាយ ឬចំណុចណាមួយ សូមប្រាប់មកខ្ញុំមុនពេលចុច Proceed។

- **ប្រធានបទ (Confirmed)**: គ្របដណ្តប់ទាំងអស់ — ចំណេះដឹងទូទៅ បច្ចេកវិទ្យា (IT) មុខវិជ្ជាសាលារៀន និងព័ត៌មានសហគមន៍។
- **ការគ្រប់គ្រងមាតិកា (Confirmed)**: បើកទូលាយឲ្យអ្នកប្រើប្រាស់ទូទៅចូលរួមបង្ហោះបាន ដោយភ្ជាប់ជាមួយប្រព័ន្ធ Cloud (Firebase Firestore & Google Sign-In) ដើម្បីឲ្យអ្នកគ្រប់គ្នាអាចឃើញមាតិកាថ្មីៗរួមគ្នា និងការពារសិទ្ធិកែប្រែ/លុបសម្រាប់តែម្ចាស់អត្ថបទ។
- **ភាសា (Confirmed)**: ពីរភាសា (**ភាសាខ្មែរ និង English**) ជាមួយប៊ូតុងប្តូរភាសាងាយស្រួល។
- **រចនាប័ទ្ម (Confirmed)**: ភ្លឺស្រឡះ បែបសិក្សា និងទស្សនាវដ្តី (Warm archival alabaster paper, editorial hierarchy, clean hairline dividers)។
- **ឈ្មោះវេបសាយដែលស្នើ (Open Decision)**: **សាស្ត្រា (Sastra)** — មានន័យថាជាគម្ពីរ ឬអត្ថបទសិក្សា។ អ្នកអាចស្នើប្តូរទៅឈ្មោះផ្សេងបានតាមចិត្ត។
- **ការរៀបចំ Firebase**: នៅពេលអ្នកយល់ព្រមលើផែនការនេះ ខ្ញុំនឹងបើកផ្ទាំងដំឡើង Firebase ជូនអ្នកចុចយល់ព្រម (Google Sign-In និង Firestore Database) មុននឹងដាក់ឲ្យដំណើរការប្រព័ន្ធផ្ទុកទិន្នន័យពិត។

---

## 1. ទិដ្ឋភាពទូទៅ និងគោលគំនិត (Overview & Core Concept)

- **មុខងារចម្បង (What It Does)**:
  1. **មេរៀន (Lessons)**: អត្ថបទបង្រៀនមានរចនាសម្ព័ន្ធជាជំពូក/ផ្នែក រយៈពេលអាន កម្រិត (ដំបូង/មធ្យម/កម្រិតខ្ពស់) និងឧទាហរណ៍។
  2. **ឯកសារ (Documents)**: បណ្ណាល័យឯកសារសិក្សា (PDF, DOCX, Slides, សៀវភៅអេឡិចត្រូនិក) ជាមួយតារាងព័ត៌មានលម្អិត (ប្រភេទឯកសារ ទំហំ អ្នកចងក្រង) និងតំណភ្ជាប់បើក/ទាញយក។
  3. **ព័ត៌មាន និងអត្ថបទ (Articles & News)**: កន្លែងចែករំលែកព័ត៌មានសិក្សា បច្ចេកវិទ្យា និងអត្ថបទសហគមន៍ បែបទស្សនាវដ្តីអានស្រួលភ្នែក។
  4. **កម្រងរូបភាព (Photo Gallery)**: ការតាំងបង្ហាញរូបភាពអមដោយចំណងជើង ការពិពណ៌នា និងផ្ទាំងពង្រីកមើលរូបពេញអេក្រង់ (Lightbox)។
  5. **ការចូលរួមបង្ហោះពីសហគមន៍ (Community Publishing)**: ទម្រង់បង្ហោះសាមញ្ញដែលអាចជ្រើសប្រភេទមាតិកា ដាក់ចំណងជើង (ខ្មែរ/អង់គ្លេស) ជ្រើសប្រធានបទ ភ្ជាប់តំណរូបភាព ឬតំណឯកសារ និងសរសេរខ្លឹមសារជាកថាខណ្ឌ។
  6. **ការស្វែងរក ច្រោះប្រធានបទ រក្សាទុក និងមតិ (Search, Filter, Bookmarks & Comments)**: ស្វែងរកភ្លាមៗ ច្រោះតាមប្រភេទ ឬប្រធានបទ រក្សាទុកអត្ថបទផ្ទាល់ខ្លួន និងបញ្ចេញមតិពិភាក្សា។
- **ក្រុមអ្នកប្រើប្រាស់គោលដៅ (Target Audience)**: សិស្ស និស្សិត គ្រូបង្រៀន អ្នកស្រាវជ្រាវ និងអ្នកចូលចិត្តអាន/ចែករំលែកចំណេះដឹងជាភាសាខ្មែរ និងអង់គ្លេស។
- **គុណតម្លៃសំខាន់ (Key Value)**: ប្រមូលផ្តុំមេរៀន ឯកសារ ព័ត៌មាន និងរូបភាពនៅកន្លែងតែមួយ ដោយមានបទពិសោធន៍អានស្អាតដូចទស្សនាវដ្តីបោះពុម្ព ងាយស្រួលស្វែងរក និងបើកទូលាយឲ្យសហគមន៍ចូលរួមបន្ថែមមាតិកា។

---

## 2. បទពិសោធន៍អ្នកប្រើប្រាស់ និងការរចនា (User Experience & Visual Design)

- **លំហូរការប្រើប្រាស់ចម្បង (Key User Flows)**:
  1. **ទំព័រដើមបែបទស្សនាវដ្តី (Editorial Front Page)**: ចូលដល់ភ្លាម ឃើញអត្ថបទពិសេស (Lead Story) ធំច្បាស់លាស់ អមដោយអត្ថបទសំខាន់ៗរង (Secondary Features) និងបញ្ជីបណ្ណសារថ្មីៗបែងចែកតាមផ្នែក មេរៀន · ឯកសារ · ព័ត៌មាន · រូបភាព។ មានផ្ទាំងច្រោះប្រភេទ ស្វែងរក និងប្តូរភាសា (ខ្មែរ / EN) នៅរបារឧបករណ៍ខាងក្រោមក្បាលទំព័រ។
  2. **ផ្ទាំងអានអត្ថបទ និងមេរៀន (Asymmetric Reading View)**: ជួរអានកណ្តាលទទឹងសមរម្យ (`65–75ch`) សម្រាប់អានស្រួលភ្នែក អមដោយរបារព័ត៌មានខាងស្តាំ (ប្រធានបទ អ្នកសរសេរ កាលបរិច្ឆេទ ឯកសារភ្ជាប់ ប៊ូតុងរក្សាទុក និងរបារតាមដានកម្រិតអាននៅខាងលើ)។
  3. **ផ្ទាំងបង្ហាញកម្រងរូបភាព (Gallery & Lightbox)**: ប្លង់រូបភាពមានសមាមាត្រស្អាត (4:3 / 16:9) ជាមួយការពិពណ៌នាខ្លីខាងក្រោមរូប (Figure Caption) និងចុចពង្រីកមើលរូបច្បាស់ដោយអាចរំកិលទៅរូបបន្ទាប់/មុនបាន។
  4. **ផ្ទាំងបង្ហោះ និងគ្រប់គ្រងអត្ថបទផ្ទាល់ខ្លួន (Publish & My Contributions)**: អ្នកប្រើប្រាស់ចុច "ចូលរួមបង្ហោះ / Publish" -> ចូលគណនី Google (បើមិនទាន់បានចូល) -> បំពេញព័ត៌មានមេរៀន/ឯកសារ/អត្ថបទ/រូបភាព -> មើលគំរូមុនបង្ហោះ (Preview) -> ចុះផ្សាយឡើង Cloud ភ្លាមៗ។ អ្នកប្រើប្រាស់ក៏មានទំព័រផ្ទាល់ខ្លួនដើម្បីមើលអត្ថបទដែលខ្លួនបានបង្ហោះ (កែប្រែ/លុប) និងអត្ថបទដែលបានរក្សាទុក (Bookmarks)។

- **អត្តសញ្ញាណ និងពណ៌ (Visual Identity & Theme)**:
  - *Aesthetic Direction*: **Archival Academic Editorial** — ភ្លឺស្រឡះ ស្ងប់ស្ងាត់ មានទម្ងន់បញ្ញា ដូចទស្សនាវដ្តីសាកលវិទ្យាល័យ និងបណ្ណាល័យទំនើប។
  - *Color Palette & Mood (60-30-10)*:
    - **60% Canvas**: Warm alabaster paper (`#FAF8F4` / `--background`) និងក្រដាសអានពណ៌សបរិសុទ្ធ (`#FFFFFF` / `--surface`)។
    - **30% Structural Surfaces & Ink**: ពណ៌ទឹកខ្មៅចាស់ (`#1C1917` / `--foreground`), អក្សរបន្ទាប់បន្សំ (`#57534E`), និងបន្ទាត់ខណ្ឌស្តើងៗ 1px (`#E7E2D9` / `--border`)។
    - **10% Focal Accent**: Deep Academic Lapis (`#1E3A8A` / `--primary`) សម្រាប់ប៊ូតុងសំខាន់ៗ និងផ្ទាំងជ្រើសរើសសកម្ម រួមជាមួយពណ៌ Bronze/Forest ស្រទន់សម្រាប់សម្គាល់ស្ថានភាពអាន។
  - *Typography & Hierarchy*:
    - **អក្សរខ្មែរ**: `Kantumruy Pro` (ច្បាស់ស្អាត ស្រឡះទាន់សម័យ ទាំងចំណងជើង និងអត្ថបទវែង)។
    - **English Display / Headings**: `Fraunces` (editorial serif ដែលមានលក្ខណៈទស្សនាវដ្តីសិក្សា)។
    - **English Body / Metadata**: `Source Serif 4` / `DM Sans` (លេខទាំងអស់ប្រើ `tabular-nums` ដើម្បីឲ្យតារាងឯកសារ និងកាលបរិច្ឆេទត្រង់ជួរស្អាត)។
  - *Layout & Restraint*:
    - **Top Bar Contract (3 zones)**: ឈ្មោះម៉ាក `សាស្ត្រា` (1 ជួរ) — តំណភ្ជាប់សំខាន់ 5 (`ទំព័រដើម`, `មេរៀន`, `ឯកសារ`, `ព័ត៌មាន`, `រូបភាព`) — ប៊ូតុងសំខាន់ 1 (`បង្ហោះ` ឬ `គណនី`)។
    - **Zero-Pill Metadata**: ព័ត៌មានកាលបរិច្ឆេទ អ្នកសរសេរ ប្រធានបទ និងរយៈពេលអាន ប្រើអក្សរស្អាតៗខណ្ឌដោយ `·` ដោយគ្មានប្រអប់មូលពណ៌ឆើតឆាយរញ៉េរញ៉ៃ។
    - **Hairline Dividers & Whitespace**: ប្រើចន្លោះទំនេរ និងបន្ទាត់ 1px ជំនួសការគូសប្រអប់ត្រួតលើគ្នា។ ទទឹងអេក្រង់កុំព្យូទ័រពេញលេញ (baseline 1440px) និងឆ្លើយតបស្អាតលើទូរស័ព្ទ (Sticky bar ≤ 15%)។
  - *Motion & States*: ចលនាស្រទន់លឿន (≤ 200ms) សម្រាប់ប្តូរផ្ទាំង របារអាន និង Lightbox។ មានស្ថានភាព Loading, Empty State ច្បាស់លាស់ (រួមទាំងប៊ូតុងបំពេញអត្ថបទគំរូ ១ ចុច សម្រាប់ម្ចាស់គម្រោងសាកល្បង), និងសារជូនដំណឹងពេលបង្ហោះ ឬរក្សាទុកជោគជ័យ។

---

## 3. ការសម្រេចចិត្តបច្ចេកទេសសំខាន់ៗ និងជម្រើស (Key Product Decisions & Trade-Offs)

- **Decision 1: ប្រព័ន្ធផ្ទុកទិន្នន័យ និងគណនី (Firebase Firestore + Google Sign-In)**
  - *Chosen Approach*: ប្រើ Firebase Firestore (Enterprise Edition) រួមជាមួយ Google Sign-In។ អ្នកទស្សនាអាចអានមាតិកាដែលបានចុះផ្សាយ (`status == 'published'`) ដោយមិនបាច់ Login ទេ ប៉ុន្តែត្រូវ Login Google ដើម្បីបង្ហោះ កែប្រែ លុប បញ្ចេញមតិ ឬរក្សាទុក Bookmarks។
  - *Why*: សមស្របបំផុតសម្រាប់វេបសាយសហគមន៍ដែលអ្នកប្រើប្រាស់ទូទៅអាចចូលរួមបង្ហោះ និងឃើញទិន្នន័យដូចគ្នាលើគ្រប់ឧបករណ៍។
  - *Alternatives Considered*: ការផ្ទុកត្រឹម `localStorage` មិនអាចឲ្យអ្នកប្រើប្រាស់ផ្សេងគ្នាមើលឃើញអត្ថបទគ្នាបានទេ។

- **Decision 2: ការដាក់រូបភាព និងឯកសារភ្ជាប់ (Media & Attachments Strategy)**
  - *Chosen Approach*: ប្រើប្រាស់រូបភាពគុណភាពខ្ពស់ដែលបង្កើតក្នុងគម្រោងផ្ទាល់សម្រាប់មាតិកាគំរូ និងអនុញ្ញាតឲ្យអ្នកប្រើប្រាស់ភ្ជាប់តំណ URL សុវត្ថិភាព (`https://`) សម្រាប់រូបភាពខាងក្រៅ និងឯកសារទាញយក (PDF, Google Drive, Slides, Docs)។
  - *Why*: ឯកសារនីមួយៗក្នុង Firestore មានដែនកំណត់ 1MB ហើយមិនគួររក្សាទុក File រូបភាព ឬ PDF ធំៗដោយផ្ទាល់ក្នុង Database ឡើយ។ ការប្រើ validated HTTPS links ជួយឲ្យវេបសាយលឿន សន្សំ Quota និងមិនមានបញ្ហាលើសទំហំ។
  - *Alternatives Considered*: ការបញ្ចូល Base64 ធំៗចូល Firestore អាចធ្វើឲ្យខូចទិន្នន័យ ឬអស់ Quota លឿន។

- **Decision 3: ការគ្រប់គ្រងភាសា (Bilingual Content Model)**
  - *Chosen Approach*: រាល់ម៉ឺនុយ ប៊ូតុង និងសារប្រព័ន្ធមានវចនានុក្រមពីរភាសា (ខ្មែរ/English) ពេញលេញ។ ចំណែកអត្ថបទដែលអ្នកប្រើប្រាស់បង្ហោះ អាចបញ្ចូលចំណងជើង/សេចក្តីសង្ខេបទាំងភាសាខ្មែរ និងអង់គ្លេស (ឬភាសាណាមួយក៏បាន ហើយប្រព័ន្ធនឹងបង្ហាញភាសាដែលមានដោយស្វ័យប្រវត្តិ)។
  - *Why*: មិនបង្ខំអ្នកបង្ហោះឲ្យត្រូវតែបកប្រែពីរភាសាគ្រប់ពេល ប៉ុន្តែនៅតែគាំទ្រការអានពីរភាសាយ៉ាងរលូន។

- **Decision 4: ការការពារព័ត៌មានផ្ទាល់ខ្លួន (PII Isolation)**
  - *Chosen Approach*: បំបែកព័ត៌មានអ្នកប្រើប្រាស់សាធារណៈ (`publicProfiles` — មានតែឈ្មោះបង្ហាញ និងរូបតំណាង) ពីព័ត៌មានឯកជន (`privateUsers` — ដូចជាអ៊ីមែល និង Bookmarks) ដែលអាចមើលបានតែម្ចាស់គណនីប៉ុណ្ណោះ។

---

## 4. ស្ថាបត្យកម្មបច្ចេកទេស និងទិន្នន័យ (Technical Architecture & Data Strategy)

### ដ្យាក្រាមស្ថាបត្យកម្ម (System & Component Diagram)

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                       Sastra (សាស្ត្រា) Web App                         │
│        React + Vite + Tailwind CSS + Bilingual Context (KM / EN)        │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │
        ┌───────────────────────┼───────────────────────┐
        ▼                       ▼                       ▼
┌───────────────┐      ┌─────────────────┐     ┌─────────────────┐
│   Top Bar     │      │   Main Views    │     │  Modals/Drawers │
│ 3-Zone Header │      │  - Front Page   │     │  - Publish Form │
│ Brand · Nav · │      │  - Category Hub │     │  - Lightbox     │
│ Primary CTA   │      │  - Reader View  │     │  - Auth Prompt  │
│               │      │  - My Space     │     │                 │
└───────────────┘      └────────┬────────┘     └────────┬────────┘
                                │                       │
                                └───────────┬───────────┘
                                            ▼
                   ┌─────────────────────────────────────────┐
                   │   Validation & Firebase Service Layer   │
                   │  - Blueprint Schema Guards              │
                   │  - URL Sanitization (https:// only)     │
                   │  - Error Boundary & Structured Errors   │
                   └────────────────────┬────────────────────┘
                                        │
                  ┌─────────────────────┴─────────────────────┐
                  ▼                                           ▼
┌─────────────────────────────────┐         ┌─────────────────────────────────┐
│        Firebase Auth            │         │     Cloud Firestore (DB)        │
│    Google Sign-In (Popup)       │         │  - /posts/{postId}              │
│  (Email Verified Enforcement)   │         │    └─ /comments/{commentId}     │
└─────────────────────────────────┘         │  - /publicProfiles/{uid}        │
                                            │  - /users/{uid}/bookmarks/{id}  │
                                            │  - /users/{uid}/private/info    │
                                            │  - /admins/{uid}                │
                                            │  - /meta/seedState              │
                                            └─────────────────────────────────┘
```

### គំរូទិន្នន័យ (Data Model & Security Boundaries)

- **`/posts/{postId}`** (Public read when `status == 'published'`, Auth verified create, Owner/Admin update/delete):
  - `id`, `type` (`lesson` | `document` | `article` | `photo`)
  - `category` (`general` | `it` | `school` | `community`)
  - `titleKm`, `titleEn`, `summaryKm`, `summaryEn`, `body` (កថាខណ្ឌ ឬរចនាសម្ព័ន្ធមេរៀន)
  - `coverImageUrl` (validated `https://` ឬ `/src/assets/...`), `galleryUrls` (array ≤ 8 items, validated URLs)
  - `attachmentUrl`, `attachmentName`, `attachmentType` (`PDF` | `DOCX` | `SLIDES` | `LINK` | `NONE`), `attachmentSizeLabel`
  - `difficulty` (`beginner` | `intermediate` | `advanced` | `none`), `readTimeMinutes`
  - `authorId` (matches `request.auth.uid`), `authorName`, `authorPhotoUrl`
  - `status` (`published` | `draft`), `commentCount`, `createdAt`, `updatedAt` (strict `request.time`)
- **`/posts/{postId}/comments/{commentId}`** (Public read for published post, Auth verified create, Owner/Admin delete):
  - `authorId`, `authorName`, `authorPhotoUrl`, `text` (bounded length ≤ 1000 chars), `createdAt`
- **`/publicProfiles/{uid}`** (Public read, Owner create/update — no email/PII stored)
- **`/users/{uid}/private/info`** (Owner-only read/write — email & language preference)
- **`/users/{uid}/bookmarks/{postId}`** (Owner-only read/write — saved post references)
- **`/admins/{uid}`** (Admin role lookup document, read-only for signed-in users via `exists()`, never self-assigned from client)

### ការផ្គូផ្គងសកម្មភាពអ្នកប្រើប្រាស់ និង State (Interactive Component & State Mapping)

- **Filter & Search Toolbar**: តម្រង `type` (`all`, `lesson`, `document`, `article`, `photo`), តម្រង `category` (`all`, `general`, `it`, `school`, `community`), និងប្រអប់ស្វែងរកតាមចំណងជើង/សេចក្តីសង្ខេប។ រាល់ Query លើ Firestore ត្រូវកំណត់ `limit(...)` ជានិច្ចដើម្បីសន្សំ Quota។
- **Language Toggle (KM / EN)**: ផ្លាស់ប្តូរ `locale` រវាង `km` និង `en` ហើយរក្សាទុកក្នុង `localStorage` សម្រាប់ភ្ញៀវទូទៅ (និង sync ទៅ `/users/{uid}/private/info` ពេលចូលគណនី)។
- **Publish / Edit Post Modal**: ពិនិត្យសុពលភាពទិន្នន័យមុនបញ្ជូន (ចំណងជើង ប្រភេទ ទំហំតួអក្សរ និង `https://` URLs), បង្ហាញ Preview, បន្ទាប់មកសរសេរទៅ Firestore ជាមួយ `serverTimestamp()`។ ប្រសិនបើមានបញ្ហា សារកំហុសនឹងបង្ហាញច្បាស់ក្នុង Form ដោយមិនបាត់បង់អត្ថបទដែលអ្នកប្រើបានវាយ។
- **Reader View & Comments**: ផ្ទុកមតិកើតមានតាម subcollection `/comments` ជាមួយប៊ូតុងផ្ញើមតិ និងលុបមតិផ្ទាល់ខ្លួន។ ការបន្ថែម/លុបមតិ ធ្វើឡើងជាមួយ Batch Atomic update លើ `commentCount` នៃ Post។
- **One-Click Demo Content Seeding**: នៅពេលវេបសាយទើបដំឡើងថ្មីមិនទាន់មានទិន្នន័យ នឹងបង្ហាញទំព័រ Empty State ដ៏ស្រស់ស្អាត ហើយមានប៊ូតុងសម្រាប់អ្នកប្រើប្រាស់ដំបូង (ឬ Admin) ចុចបញ្ចូលមេរៀន ឯកសារ អត្ថបទ និងកម្រងរូបភាពគំរូ (≤ 8 អត្ថបទដែលប្រើរូបភាពបង្កើតក្នុងគម្រោងផ្ទាល់) តែម្តងគត់ដោយការពារតាម `/meta/seedState`។

### រូបភាពដែលនឹងបង្កើតសម្រាប់វេបសាយ (Visual Assets Plan)

នឹងបង្កើតរូបភាពគុណភាពខ្ពស់ចំនួន 6 សន្លឹកក្នុងបែបទស្សនាវដ្តីសិក្សា ភ្លឺស្រឡះ៖
1. `hero_library_reading` (`16:9`): បណ្ណាល័យសិក្សាទំនើបមានពន្លឺថ្ងៃចែងចាំង សៀវភៅ និងតុឈើ។
2. `lesson_tech_desk` (`4:3`): តុសិក្សាបច្ចេកវិទ្យា កុំព្យូទ័រយួរដៃ និងសៀវភៅកត់ត្រា។
3. `document_archive_flatlay` (`4:3`): ឯកសារស្រាវជ្រាវ និងសៀវភៅក្រណាត់រៀបយ៉ាងស្អាត។
4. `article_study_discussion` (`4:3`): សិស្សនិស្សិតកំពុងអាន និងពិភាក្សានៅតុមានពន្លឺធម្មជាតិ។
5. `photo_campus_courtyard` (`4:3`): ទីធ្លាស្ថាបត្យកម្មសាលារៀន និងពន្លឺព្រឹកព្រលឹម។
6. `photo_journal_morning` (`4:3`): សៀវភៅកំណត់ត្រា ប៊ិច និងធម្មជាតិលើតុថ្មស្រទន់។

---

## ជំហានបន្ទាប់ (Next Steps)

នៅពេលអ្នកចុច **Proceed**៖
1. ដំឡើង Firebase (Firestore & Google Sign-In) តាមរយៈផ្ទាំងយល់ព្រម។
2. បង្កើតរូបភាពទស្សនាវដ្តីទាំង 6 សន្លឹក។
3. សរសេរ `firebase-blueprint.json`, ក្បួនសុវត្ថិភាព `firestore.rules` (ឆ្លងកាត់ ESLint), និងដាក់ឲ្យដំណើរការ។
4. បង្កើតវេបសាយ **សាស្ត្រា (Sastra)** ពេញលេញទាំងខ្មែរ និងអង់គ្លេស រួចផ្ទៀងផ្ទាត់ Build & Lint។
