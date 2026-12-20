import type { PostPayload } from '../types';

export const PRESET_COVERS = {
  library: '/src/assets/images/hero_library_reading_1797672724690.jpg',
  techDesk: '/src/assets/images/lesson_tech_desk_1797672724784.jpg',
  archive: '/src/assets/images/document_archive_flatlay_1797672724818.jpg',
  discussion: '/src/assets/images/article_study_discussion_1797672726827.jpg',
  courtyard: '/src/assets/images/photo_campus_courtyard_1797672725589.jpg',
  journal: '/src/assets/images/photo_journal_morning_1797672726738.jpg',
} as const;

export const SEED_POSTS: Array<{ id: string; payload: PostPayload }> = [
  {
    id: 'seed_lesson_learning_method',
    payload: {
      type: 'lesson',
      category: 'general',
      titleKm: 'វិធីសាស្ត្ររៀនសូត្រ និងកត់ត្រាប្រកបដោយប្រសិទ្ធភាព',
      titleEn: 'A Practical Guide to Structured Study and Note-Taking',
      summaryKm: 'របៀបរៀបចំបន្ទប់អាន ការកត់ត្រាជាចំណុចសំខាន់ និងការរំឭកមេរៀនឱ្យចងចាំបានយូរ។',
      summaryEn: 'How to organize active reading notes, review cycles, and calm daily study sessions for lasting retention.',
      body: `## ០១. ការរៀបចំបរិយាកាសអាន
ការសិក្សាដែលមានគុណភាពចាប់ផ្តើមពីបរិយាកាសស្ងប់ស្ងាត់ និងពន្លឺគ្រប់គ្រាន់។ ទុកទូរសព្ទឆ្ងាយពីតុសិក្សា រៀបចំសៀវភៅកត់ត្រា និងកំណត់គោលដៅខ្លីមួយមុនចាប់ផ្តើមអានរយៈពេល ៤៥ នាទី។

## ០២. គោលការណ៍កត់ត្រាដោយខ្លួនឯង
ជៀសវាងការចម្លងពាក្យទាំងស្រុងពីសៀវភៅ។ បន្ទាប់ពីអានមួយផ្នែក ចូរបិទសៀវភៅហើយសរសេរឡើងវិញដោយភាសាខ្លួនឯងក្នុង ៣ ទៅ ៤ ប្រយោគ។

## ០៣. ការរំឭកតាមចន្លោះពេល
Active recall combined with spaced repetition turns temporary reading into durable knowledge. Review your key notes after 24 hours, again after 3 days, and once more after 2 weeks.`,
      coverImageUrl: PRESET_COVERS.library,
      videoUrl: '',
      galleryUrls: [PRESET_COVERS.journal],
      attachmentUrl: '',
      attachmentName: '',
      attachmentType: 'NONE',
      attachmentSizeLabel: '',
      difficulty: 'beginner',
      readTimeMinutes: 6,
      status: 'published',
    },
  },
  {
    id: 'seed_video_khmer_civilization',
    payload: {
      type: 'video',
      category: 'culture',
      titleKm: 'ស្ថាបត្យកម្ម និងអារ្យធម៌ខ្មែរដ៏រុងរឿង',
      titleEn: 'Khmer Civilization & Architectural Heritage',
      summaryKm: 'ការស្វែងយល់ពីប្រវត្តិសាស្ត្រ ស្ថាបត្យកម្មប្រាសាទ និងសិល្បៈវប្បធម៌ខ្មែរ។ រាល់វីដេអូត្រូវឆ្លងកាត់ការពិនិត្យដោយម្ចាស់វេបសាយ។',
      summaryEn: 'Exploring classical Khmer architecture, temple craftsmanship, and cultural history curated through Owner moderation.',
      body: `## ទិដ្ឋភាពទូទៅនៃអារ្យធម៌ខ្មែរ
អារ្យធម៌ខ្មែរមានប្រវត្តិសាស្ត្រដ៏ចំណាស់ និងរុងរឿង ជាពិសេសក្នុងសម័យអង្គរ ដែលបង្ហាញពីទេពកោសល្យដ៏អស្ចារ្យខាងវិស្វកម្មធារាសាស្ត្រ ស្ថាបត្យកម្មថ្ម និងសិល្បៈចម្លាក់។

## ការត្រួតពិនិត្យមាតិកាមុនចុះផ្សាយ
ដើម្បីរក្សាតម្លៃអប់រំ និងគុណភាពនៃវេបសាយ រាល់វីដេអូ និងអត្ថបទដែលផ្ញើដោយសមាជិកទូទៅ ត្រូវឆ្លងកាត់ការពិនិត្យ និងអនុញ្ញាតផ្ទាល់ពីម្ចាស់វេបសាយមុននឹងបង្ហាញជាសាធារណៈ។`,
      coverImageUrl: PRESET_COVERS.courtyard,
      videoUrl: '',
      galleryUrls: [PRESET_COVERS.courtyard],
      attachmentUrl: '',
      attachmentName: '',
      attachmentType: 'NONE',
      attachmentSizeLabel: '',
      difficulty: 'none',
      readTimeMinutes: 4,
      status: 'published',
    },
  },
  {
    id: 'seed_lesson_web_foundations',
    payload: {
      type: 'lesson',
      category: 'it',
      titleKm: 'មូលដ្ឋានគ្រឹះនៃការរចនា និងបង្កើតគេហទំព័រទំនើប',
      titleEn: 'Foundations of Clean Modern Web Design',
      summaryKm: 'សិក្សាអំពី HTML, CSS, ពុម្ពអក្សរខ្មែរ និងការរៀបប្លង់ឱ្យអានស្រួលលើកុំព្យូទ័រ និងទូរសព្ទ។',
      summaryEn: 'Understand semantic markup, rounded Khmer typography, color balance, and responsive layouts.',
      body: `## ០១. រចនាសម្ព័ន្ធ HTML មានអត្ថន័យ
Start every page with clear structural tags: header, nav, main, article, and footer. Semantic HTML improves accessibility and keeps code easy to maintain.

## ០២. ការជ្រើសរើសពុម្ពអក្សរខ្មែរ
សម្រាប់ភាសាខ្មែរ ពុម្ពអក្សររាងមូលដូចជា Battambang និង Kantumruy Pro ជាមួយ line-height 1.75 ឡើងទៅ ធ្វើឱ្យអត្ថបទស្រួលអាន និងស្អាតទំនើប។`,
      coverImageUrl: PRESET_COVERS.techDesk,
      videoUrl: '',
      galleryUrls: [],
      attachmentUrl: '',
      attachmentName: '',
      attachmentType: 'NONE',
      attachmentSizeLabel: '',
      difficulty: 'intermediate',
      readTimeMinutes: 8,
      status: 'published',
    },
  },
  {
    id: 'seed_document_research_template',
    payload: {
      type: 'document',
      category: 'school',
      titleKm: 'សៀវភៅណែនាំការសរសេររបាយការណ៍ស្រាវជ្រាវ',
      titleEn: 'Academic Research Report Writing Handbook',
      summaryKm: 'ឯកសារគំរូ និងរចនាសម្ព័ន្ធស្តង់ដារសម្រាប់និស្សិតក្នុងការរៀបចំរបាយការណ៍ និងឯកសារយោង។',
      summaryEn: 'A structured reference outline covering abstracts, literature reviews, citations, and formatting standards.',
      body: `## ទិដ្ឋភាពទូទៅនៃឯកសារ
ឯកសារនេះប្រមូលផ្តុំនូវរចនាសម្ព័ន្ធសំខាន់ៗសម្រាប់សិស្ស និស្សិត ដែលត្រូវសរសេររបាយការណ៍សិក្សា ឬសារណាបញ្ចប់ថ្នាក់។

## មាតិកាសំខាន់ៗ
- ទំព័រក្រប និងសេចក្តីថ្លែងអំណរគុណ
- សេចក្តីសង្ខេប (Abstract) និងពាក្យគន្លឹះ
- ជំពូកទី ១៖ សេចក្តីផ្តើម និងគោលបំណងស្រាវជ្រាវ
- ជំពូកទី ២៖ វិធីសាស្ត្រស្រាវជ្រាវ និងការពិភាក្សា
- ជំពូកទី ៣៖ សេចក្តីសន្និដ្ឋាន និងអនុសាសន៍`,
      coverImageUrl: PRESET_COVERS.archive,
      videoUrl: '',
      galleryUrls: [],
      attachmentUrl: 'https://developer.mozilla.org/en-US/docs/Learn_web_development',
      attachmentName: 'Academic Writing & Reference Guide',
      attachmentType: 'PDF',
      attachmentSizeLabel: '1.8 MB',
      difficulty: 'none',
      readTimeMinutes: 5,
      status: 'published',
    },
  },
  {
    id: 'seed_article_community_reading',
    payload: {
      type: 'article',
      category: 'community',
      titleKm: 'តម្លៃនៃការអានជាក្រុម និងការចែករំលែកចំណេះដឹងក្នុងសហគមន៍',
      titleEn: 'Why Reading Circles Build Stronger Learning Communities',
      summaryKm: 'បទពិសោធន៍ពីក្រុមសិក្សារបស់និស្សិតដែលជួបជុំគ្នាពិភាក្សាអត្ថបទ និងឯកសារថ្មីៗរៀងរាល់សប្តាហ៍។',
      summaryEn: 'Reflections from student reading groups who gather weekly to exchange essays, questions, and study resources.',
      body: `## ការរៀនសូត្រមិនមែនជារឿងឯកាទេ
នៅពេលយើងអានអត្ថបទមួយតែម្នាក់ឯង យើងអាចយល់បានតែពីទស្សនៈផ្ទាល់ខ្លួន។ ប៉ុន្តែនៅពេលមិត្តភក្តិ ៤ ទៅ ៥ នាក់ពិភាក្សារួមគ្នា ប្រធានបទដដែលនោះបង្ហាញជ្រុងជ្រោយថ្មីៗជាច្រើន។`,
      coverImageUrl: PRESET_COVERS.discussion,
      videoUrl: '',
      galleryUrls: [PRESET_COVERS.library],
      attachmentUrl: '',
      attachmentName: '',
      attachmentType: 'NONE',
      attachmentSizeLabel: '',
      difficulty: 'none',
      readTimeMinutes: 4,
      status: 'published',
    },
  },
  {
    id: 'seed_photo_campus_light',
    payload: {
      type: 'photo',
      category: 'culture',
      titleKm: 'ពន្លឺព្រឹកព្រលឹមនៅទីធ្លាសាលារៀន',
      titleEn: 'Morning Light Through the Study Courtyard',
      summaryKm: 'កម្រងរូបភាពស្ថាបត្យកម្ម និងបរិយាកាសស្ងប់ស្ងាត់មុនម៉ោងសិក្សាចាប់ផ្តើម។',
      summaryEn: 'A quiet architectural photo essay capturing sunlight, stone colonnades, and morning stillness.',
      body: `## កំណត់ចំណាំអ្នកថតរូប
រូបភាពទាំងនេះត្រូវបានថតនៅម៉ោង ៧:១៥ នាទីព្រឹក នៅពេលពន្លឺថ្ងៃស្រទន់ចាំងឆ្លងកាត់ជួរសសរ និងស្រមោលស្លឹកឈើធ្លាក់លើជញ្ជាំងពណ៌សស្រាល។`,
      coverImageUrl: PRESET_COVERS.courtyard,
      videoUrl: '',
      galleryUrls: [PRESET_COVERS.courtyard, PRESET_COVERS.library, PRESET_COVERS.discussion],
      attachmentUrl: '',
      attachmentName: '',
      attachmentType: 'NONE',
      attachmentSizeLabel: '',
      difficulty: 'none',
      readTimeMinutes: 2,
      status: 'published',
    },
  },
  {
    id: 'seed_photo_botanical_notes',
    payload: {
      type: 'photo',
      category: 'general',
      titleKm: 'សៀវភៅកំណត់ត្រា និងការសង្កេតធម្មជាតិ',
      titleEn: 'Field Notes: Morning Tea and Botanical Sketches',
      summaryKm: 'រូបភាពសៀវភៅកំណត់ហេតុ ស្លឹកឈើស្ងួត និងបទពិសោធន៍កត់ត្រាដោយដៃ។',
      summaryEn: 'Still-life studies celebrating slow handwriting, pressed botanical specimens, and reflective journaling.',
      body: `## សិល្បៈនៃការសង្កេត
ការកត់ត្រាដោយដៃជួយឱ្យយើងបន្ថយល្បឿន និងសង្កេតព័ត៌មានលម្អិតជុំវិញខ្លួនបានច្បាស់ជាងមុន។`,
      coverImageUrl: PRESET_COVERS.journal,
      videoUrl: '',
      galleryUrls: [PRESET_COVERS.journal, PRESET_COVERS.archive, PRESET_COVERS.techDesk],
      attachmentUrl: '',
      attachmentName: '',
      attachmentType: 'NONE',
      attachmentSizeLabel: '',
      difficulty: 'none',
      readTimeMinutes: 2,
      status: 'published',
    },
  },
];
