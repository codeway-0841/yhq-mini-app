import type { AiCourseSection } from '../shared/ai-courses'

/** O'zbek mentorlari tomonidan yozilgan ORIGINAL 1-kurs (7 bob, 31 dars). */
export interface InteractiveCourseContent {
  slug: string
  titleUz: string
  titleRu: string
  subtitleUz: string
  subtitleRu: string
  instructorName: string
  version: 1
  outcomes: string[]
  sections: AiCourseSection[]
}

export const INTERACTIVE_COURSE: InteractiveCourseContent = {
  "slug": "suniy-intellekt-asoslari",
  "titleUz": "Sun'iy intellekt asoslari",
  "titleRu": "Основы искусственного интеллекта",
  "subtitleUz": "Brilliant uslubida: tokenlar, neyron tarmoqlar va til modellari — o'zbekcha interaktiv darslar",
  "subtitleRu": "В стиле Brilliant: токены, нейросети и языковые модели — интерактивные уроки на узбекском",
  "instructorName": "KIVVI mentorlar jamoasi",
  "version": 1,
  "outcomes": [
    "Til modeli qanday ishlashini tushunish",
    "Token va vektor ma'nosini bilish",
    "AI javobini tanqidiy baholash"
  ],
  "sections": [
    {
      "id": "s1",
      "ord": 0,
      "title": "Bashorat va naqshlar",
      "lessons": [
        {
          "id": "ai01",
          "ord": 0,
          "title": "Til — bashorat o'yini",
          "tldr": "Har bir gap keyingi so'zni taxmin qilish imkonini beradi; model aynan shu bashoratni o'rganadi.",
          "hook": "Til keyingi so'zni qanday topishini o'rganamiz",
          "meaning": "Bu dars bashorat va naqshlar bo'limida muhim poydevor bo'ladi.",
          "objective": "Til — bashorat o'yini",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Til — bashorat o'yini",
              "body": "Odam gap o'qiganda keyingi so'zni kutadi. Kompyuter ham xuddi shunday: oldingi so'zlar asosida keyingi so'zning ehtimolligini hisoblaydi. Bu oddiy qoida til modellarining asosidir."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Til — bashorat o'yini — ko'rsatkichlar",
              "items": [
                {
                  "label": "Kutilish",
                  "value": 90
                },
                {
                  "label": "Tasodifiy so'z",
                  "value": 10
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai01-mcq",
              "prompt": "Keyingi so'zni topish: «Quyosh chiqdi, havo ...» gapida qaysi so'z eng ehtimoliy?",
              "options": [
                {
                  "id": "o1",
                  "text": "issiq"
                },
                {
                  "id": "o2",
                  "text": "kutilmagan"
                },
                {
                  "id": "o3",
                  "text": "kvadrat"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "cloze",
              "id": "ai01-cloze",
              "prompt": "Bo'sh joyni to'g'ri so'z bilan to'ldiring:",
              "template": "«Model keyingi ... ni bashorat qiladi»",
              "blanks": [
                {
                  "id": "b1",
                  "answer": "so'zni"
                }
              ],
              "pool": [
                "so'zni",
                "rangni",
                "vaqtni"
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai01-k1",
              "title": "Til — bashorat o'yini",
              "body": "Har bir gap keyingi so'zni taxmin qilish imkonini beradi; model aynan shu bashoratni o'rganadi. Odam gap o'qiganda keyingi so'zni kutadi. Kompyuter ham xuddi shunday: oldingi so'zlar asosida keyingi so'zning ehtimolligini hisoblaydi. Bu"
            },
            {
              "id": "ai01-k2",
              "title": "Nima uchun?",
              "body": "Ertalab quyosh chiqishi bilan havo isishi odatiy bog'lanishdir."
            }
          ]
        },
        {
          "id": "ai02",
          "ord": 1,
          "title": "Bigramlar: ikki so'zlik bog'lanish",
          "tldr": "Ikki qo'shni so'z birga qanchalik ko'p uchrashini sanash orqali sodda bashorat qilish mumkin.",
          "hook": "Til keyingi so'zni qanday topishini o'rganamiz",
          "meaning": "Bu dars bashorat va naqshlar bo'limida muhim poydevor bo'ladi.",
          "objective": "Bigramlar: ikki so'zlik bog'lanish",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Bigramlar: ikki so'zlik bog'lanish",
              "body": "Bigram — ketma-ket kelgan ikki so'z juftligi. Katta matnda «choy ichdi» juftligi «choy yedi» dan ko'ra ko'proq uchraydi. Shunchaki chastota hisoblab, keyingi so'zni taxmin qilish mumkin."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Bigramlar: ikki so'zlik bog'lanish — ko'rsatkichlar",
              "items": [
                {
                  "label": "choy → ichdi",
                  "value": 85
                },
                {
                  "label": "choy → yedi",
                  "value": 15
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai02-mcq",
              "prompt": "«Non ...» bigrami uchun qaysi davomi tabiiyroq?",
              "options": [
                {
                  "id": "o1",
                  "text": "yedi"
                },
                {
                  "id": "o2",
                  "text": "uchdi"
                },
                {
                  "id": "o3",
                  "text": "o'qidi"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "order",
              "id": "ai02-order",
              "prompt": "Qadamlarni to'g'ri tartibda joylashtiring:",
              "steps": [
                {
                  "id": "st1",
                  "text": "Matnni tozalash"
                },
                {
                  "id": "st2",
                  "text": "Juftliklarni sanash"
                },
                {
                  "id": "st3",
                  "text": "Eng ko'p uchraganini tanlash"
                }
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai02-k1",
              "title": "Bigramlar: ikki so'zlik bog'lanish",
              "body": "Ikki qo'shni so'z birga qanchalik ko'p uchrashini sanash orqali sodda bashorat qilish mumkin. Bigram — ketma-ket kelgan ikki so'z juftligi. Katta matnda «choy ichdi» juftligi «choy yedi» dan ko'ra ko'proq uchraydi. Shunchaki chastota "
            },
            {
              "id": "ai02-k2",
              "title": "Nima uchun?",
              "body": "Non yeyiladigan mahsulot; boshqa variantlar ma'noga mos emas."
            }
          ]
        },
        {
          "id": "ai03",
          "ord": 2,
          "title": "Kontekst uzunligi",
          "tldr": "Model qancha oldingi so'zni ko'ra olishi bashorat sifatiga ta'sir qiladi.",
          "hook": "Til keyingi so'zni qanday topishini o'rganamiz",
          "meaning": "Bu dars bashorat va naqshlar bo'limida muhim poydevor bo'ladi.",
          "objective": "Kontekst uzunligi",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Kontekst uzunligi",
              "body": "Faqat bitta oldingi so'zga qarash ko'pincha yetarli emas. «U bankka bordi» deganda «bank» so'zining ma'nosi oldingi gapga bog'liq. Kontekst kengaysa, model ma'noni aniqroq tushunadi."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Kontekst uzunligi — ko'rsatkichlar",
              "items": [
                {
                  "label": "1 so'z",
                  "value": 35
                },
                {
                  "label": "3 so'z",
                  "value": 65
                },
                {
                  "label": "10 so'z",
                  "value": 92
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai03-mcq",
              "prompt": "Qaysi holatda kengroq kontekst KO'PROQ zarur?",
              "options": [
                {
                  "id": "o1",
                  "text": "«U qayiqni ...»"
                },
                {
                  "id": "o2",
                  "text": "«U daryo bo'yida qayiqni ...» va undan oldingi gap"
                },
                {
                  "id": "o3",
                  "text": "Hech biri"
                }
              ],
              "correctOptionId": "o2"
            },
            {
              "kind": "cloze",
              "id": "ai03-cloze",
              "prompt": "Bo'sh joyni to'g'ri so'z bilan to'ldiring:",
              "template": "Kontekst kengayganda bashorat ... bo'ladi",
              "blanks": [
                {
                  "id": "b1",
                  "answer": "aniqroq"
                }
              ],
              "pool": [
                "aniqroq",
                "sekinroq",
                "qisqaroq"
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai03-k1",
              "title": "Kontekst uzunligi",
              "body": "Model qancha oldingi so'zni ko'ra olishi bashorat sifatiga ta'sir qiladi. Faqat bitta oldingi so'zga qarash ko'pincha yetarli emas. «U bankka bordi» deganda «bank» so'zining ma'nosi oldingi gapga bog'liq. Kontekst "
            },
            {
              "id": "ai03-k2",
              "title": "Nima uchun?",
              "body": "Qo'shimcha ma'lumot «u» va «qayiq» haqidagi noaniqlikni yo'qotadi."
            }
          ]
        },
        {
          "id": "ai04",
          "ord": 3,
          "title": "Ehtimollik va tarqatish",
          "tldr": "Model bitta javob emas, barcha mumkin so'zlar uchun ehtimollik beradi.",
          "hook": "Til keyingi so'zni qanday topishini o'rganamiz",
          "meaning": "Bu dars bashorat va naqshlar bo'limida muhim poydevor bo'ladi.",
          "objective": "Ehtimollik va tarqatish",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Ehtimollik va tarqatish",
              "body": "Til modeli «yaxshi» deb bitta so'zni belgilamaydi; u lug'atdagi har bir so'zga ehtimollik qo'yadi. Keyin eng yuqori ehtimollikli so'zni tanlaydi yoki ulardan tasodifiy namuna oladi."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Ehtimollik va tarqatish — ko'rsatkichlar",
              "items": [
                {
                  "label": "eng yuqori",
                  "value": 70
                },
                {
                  "label": "ikkinchi",
                  "value": 20
                },
                {
                  "label": "boshqalar",
                  "value": 10
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai04-mcq",
              "prompt": "Ehtimolliklarning yig'indisi qancha bo'lishi kerak?",
              "options": [
                {
                  "id": "o1",
                  "text": "1 (yoki 100%)"
                },
                {
                  "id": "o2",
                  "text": "0"
                },
                {
                  "id": "o3",
                  "text": "1000"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "order",
              "id": "ai04-order",
              "prompt": "Qadamlarni to'g'ri tartibda joylashtiring:",
              "steps": [
                {
                  "id": "st1",
                  "text": "Har bir so'zga ball berish"
                },
                {
                  "id": "st2",
                  "text": "Ballarni ehtimollikka aylantirish"
                },
                {
                  "id": "st3",
                  "text": "Tanlash yoki namuna olish"
                }
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai04-k1",
              "title": "Ehtimollik va tarqatish",
              "body": "Model bitta javob emas, barcha mumkin so'zlar uchun ehtimollik beradi. Til modeli «yaxshi» deb bitta so'zni belgilamaydi; u lug'atdagi har bir so'zga ehtimollik qo'yadi. Keyin eng yuqori ehtimollikli so'zni tanl"
            },
            {
              "id": "ai04-k2",
              "title": "Nima uchun?",
              "body": "Barcha mumkin natijalar ehtimolliklari yig'indisi doimo 1 ga teng."
            }
          ]
        },
        {
          "id": "ai05",
          "ord": 4,
          "title": "Harorat (temperature)",
          "tldr": "Harorat parametri javobning qanchalik tasodifiy bo'lishini boshqaradi.",
          "hook": "Til keyingi so'zni qanday topishini o'rganamiz",
          "meaning": "Bu dars bashorat va naqshlar bo'limida muhim poydevor bo'ladi.",
          "objective": "Harorat (temperature)",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Harorat (temperature)",
              "body": "Past haroratda model doimo eng ehtimoliy so'zni tanlaydi — javob barqaror va takrorlanuvchan. Yuqori haroratda kamroq ehtimoliy so'zlar ham tanlanadi — javob ijodiyroq, lekin xatolarga moyilroq."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Harorat (temperature) — ko'rsatkichlar",
              "items": [
                {
                  "label": "0.2 → barqaror",
                  "value": 40
                },
                {
                  "label": "0.8 → xilma-xil",
                  "value": 75
                },
                {
                  "label": "1.5 → tasodifiy",
                  "value": 95
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai05-mcq",
              "prompt": "Aniq faktik savol uchun haroratni qanday sozlash ma'qul?",
              "options": [
                {
                  "id": "o1",
                  "text": "Past (0–0.3)"
                },
                {
                  "id": "o2",
                  "text": "Juda yuqori (1.5+)"
                },
                {
                  "id": "o3",
                  "text": "Harorat ahamiyatsiz"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "cloze",
              "id": "ai05-cloze",
              "prompt": "Bo'sh joyni to'g'ri so'z bilan to'ldiring:",
              "template": "Harorat past bo'lsa, javob ... bo'ladi",
              "blanks": [
                {
                  "id": "b1",
                  "answer": "barqaror"
                }
              ],
              "pool": [
                "barqaror",
                "tasodifiy",
                "uzun"
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai05-k1",
              "title": "Harorat (temperature)",
              "body": "Harorat parametri javobning qanchalik tasodifiy bo'lishini boshqaradi. Past haroratda model doimo eng ehtimoliy so'zni tanlaydi — javob barqaror va takrorlanuvchan. Yuqori haroratda kamroq ehtimoliy so'zlar ham "
            },
            {
              "id": "ai05-k2",
              "title": "Nima uchun?",
              "body": "Faktik javobda izchillik muhim, shuning uchun past harorat afzal."
            }
          ]
        }
      ]
    },
    {
      "id": "s2",
      "ord": 1,
      "title": "Til modellari qanday o'rganadi",
      "lessons": [
        {
          "id": "ai06",
          "ord": 0,
          "title": "Xato va yo'qotish",
          "tldr": "Model bashorati haqiqiy so'zdan qanchalik uzoq bo'lsa, yo'qotish shunchalik katta.",
          "hook": "Xatolardan vaznlar qanday yangilanishini ko'ramiz",
          "meaning": "Bu dars til modellari qanday o'rganadi bo'limida muhim poydevor bo'ladi.",
          "objective": "Xato va yo'qotish",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Xato va yo'qotish",
              "body": "O'qitishda model keyingi so'zni bashorat qiladi va haqiqiy so'z bilan solishtiradi. Farq «yo'qotish» (loss) deb ataladi. Maqsad — yo'qotishni asta-sekin kamaytirish."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Xato va yo'qotish — ko'rsatkichlar",
              "items": [
                {
                  "label": "1-davr: yuqori",
                  "value": 95
                },
                {
                  "label": "10-davr: o'rta",
                  "value": 55
                },
                {
                  "label": "100-davr: past",
                  "value": 15
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai06-mcq",
              "prompt": "Yo'qotish kamayayotgani nimani bildiradi?",
              "options": [
                {
                  "id": "o1",
                  "text": "Model yaxshiroq bashorat qilyapti"
                },
                {
                  "id": "o2",
                  "text": "Model yodlab bo'ldi"
                },
                {
                  "id": "o3",
                  "text": "Ma'lumot tugadi"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "order",
              "id": "ai06-order",
              "prompt": "Qadamlarni to'g'ri tartibda joylashtiring:",
              "steps": [
                {
                  "id": "st1",
                  "text": "Bashorat qilish"
                },
                {
                  "id": "st2",
                  "text": "Haqiqiy so'z bilan solishtirish"
                },
                {
                  "id": "st3",
                  "text": "Yo'qotishni hisoblash"
                },
                {
                  "id": "st4",
                  "text": "Vaznlarni yangilash"
                }
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai06-k1",
              "title": "Xato va yo'qotish",
              "body": "Model bashorati haqiqiy so'zdan qanchalik uzoq bo'lsa, yo'qotish shunchalik katta. O'qitishda model keyingi so'zni bashorat qiladi va haqiqiy so'z bilan solishtiradi. Farq «yo'qotish» (loss) deb ataladi. Maqsad — yo'qotishn"
            },
            {
              "id": "ai06-k2",
              "title": "Nima uchun?",
              "body": "Kam yo'qotish bashorat haqiqiy ma'lumotga yaqinlashayotganini ko'rsatadi."
            }
          ]
        },
        {
          "id": "ai07",
          "ord": 1,
          "title": "Vaznlar nima?",
          "tldr": "Vaznlar — model bilgan bog'lanishlarning sonli ifodasi.",
          "hook": "Xatolardan vaznlar qanday yangilanishini ko'ramiz",
          "meaning": "Bu dars til modellari qanday o'rganadi bo'limida muhim poydevor bo'ladi.",
          "objective": "Vaznlar nima?",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Vaznlar nima?",
              "body": "Har bir neyron bog'lanishining vazni bor. Dastlab ular tasodifiy, o'qitish davomida esa xato miqdoriga qarab oz-ozdan tuzatiladi. Millionlab vaznlar birgalikda til qoidalarini ifodalaydi."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Vaznlar nima? — ko'rsatkichlar",
              "items": [
                {
                  "label": "Boshlang'ich",
                  "value": 20
                },
                {
                  "label": "O'qitishdan keyin",
                  "value": 88
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai07-mcq",
              "prompt": "Vazn qanday o'zgaradi?",
              "options": [
                {
                  "id": "o1",
                  "text": "Xato yo'nalishi bo'yicha kichik qadam"
                },
                {
                  "id": "o2",
                  "text": "Bir zumda nolga tushadi"
                },
                {
                  "id": "o3",
                  "text": "O'zgarmaydi"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "cloze",
              "id": "ai07-cloze",
              "prompt": "Bo'sh joyni to'g'ri so'z bilan to'ldiring:",
              "template": "Vaznlar dastlab ... beriladi",
              "blanks": [
                {
                  "id": "b1",
                  "answer": "tasodifiy"
                }
              ],
              "pool": [
                "tasodifiy",
                "aniq",
                "nolga teng"
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai07-k1",
              "title": "Vaznlar nima?",
              "body": "Vaznlar — model bilgan bog'lanishlarning sonli ifodasi. Har bir neyron bog'lanishining vazni bor. Dastlab ular tasodifiy, o'qitish davomida esa xato miqdoriga qarab oz-ozdan tuzatiladi. Millionlab"
            },
            {
              "id": "ai07-k2",
              "title": "Nima uchun?",
              "body": "Gradient tushish usuli vaznlarni xatoni kamaytiradigan tomonga sekin siljitadi."
            }
          ]
        },
        {
          "id": "ai08",
          "ord": 2,
          "title": "O'rganish tezligi",
          "tldr": "Qadam kattaligi juda katta bo'lsa model o'qitishdan chiqib ketishi mumkin.",
          "hook": "Xatolardan vaznlar qanday yangilanishini ko'ramiz",
          "meaning": "Bu dars til modellari qanday o'rganadi bo'limida muhim poydevor bo'ladi.",
          "objective": "O'rganish tezligi",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "O'rganish tezligi",
              "body": "O'rganish tezligi (learning rate) har bir qadamda vazn qanchalik o'zgarishini belgilaydi. Juda katta tezlik eng yaxshi nuqtani o'tib yuboradi, juda kichik esa o'qitishni juda sekinlashtiradi."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "O'rganish tezligi — ko'rsatkichlar",
              "items": [
                {
                  "label": "Juda kichik",
                  "value": 20
                },
                {
                  "label": "Muvozanatli",
                  "value": 95
                },
                {
                  "label": "Juda katta",
                  "value": 60
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai08-mcq",
              "prompt": "O'rganish tezligi juda katta bo'lsa nima bo'ladi?",
              "options": [
                {
                  "id": "o1",
                  "text": "Yo'qotish tebranib yomonlashishi mumkin"
                },
                {
                  "id": "o2",
                  "text": "Har doim tezroq yaxshilanadi"
                },
                {
                  "id": "o3",
                  "text": "Hech narsa o'zgarmaydi"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "order",
              "id": "ai08-order",
              "prompt": "Qadamlarni to'g'ri tartibda joylashtiring:",
              "steps": [
                {
                  "id": "st1",
                  "text": "Yo'qotishni hisoblash"
                },
                {
                  "id": "st2",
                  "text": "Gradientni topish"
                },
                {
                  "id": "st3",
                  "text": "Tezlik bilan qadam tashlash"
                }
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai08-k1",
              "title": "O'rganish tezligi",
              "body": "Qadam kattaligi juda katta bo'lsa model o'qitishdan chiqib ketishi mumkin. O'rganish tezligi (learning rate) har bir qadamda vazn qanchalik o'zgarishini belgilaydi. Juda katta tezlik eng yaxshi nuqtani o'tib yuborad"
            },
            {
              "id": "ai08-k2",
              "title": "Nima uchun?",
              "body": "Katta qadam optimal vaznlarni o'tib yuboradi."
            }
          ]
        },
        {
          "id": "ai09",
          "ord": 3,
          "title": "Yodlash va umumlashtirish",
          "tldr": "Model o'qitish ma'lumotini yodlab qolishi va yangi matnda xato qilishi mumkin.",
          "hook": "Xatolardan vaznlar qanday yangilanishini ko'ramiz",
          "meaning": "Bu dars til modellari qanday o'rganadi bo'limida muhim poydevor bo'ladi.",
          "objective": "Yodlash va umumlashtirish",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Yodlash va umumlashtirish",
              "body": "Yaxshi model ko'rgan misollarni yodlamasdan, qoidani umumlashtirishi kerak. O'qitish va sinov natijalari orasidagi katta farq ortiqcha moslashuv (overfitting) belgisidir."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Yodlash va umumlashtirish — ko'rsatkichlar",
              "items": [
                {
                  "label": "O'qitish: 98%",
                  "value": 98
                },
                {
                  "label": "Sinov: 62%",
                  "value": 62
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai09-mcq",
              "prompt": "O'qitish aniqligi 98%, sinov aniqligi 62% — bu nima?",
              "options": [
                {
                  "id": "o1",
                  "text": "Ortiqcha moslashuv"
                },
                {
                  "id": "o2",
                  "text": "Yetarli o'qitilmagan"
                },
                {
                  "id": "o3",
                  "text": "Ideal model"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "cloze",
              "id": "ai09-cloze",
              "prompt": "Bo'sh joyni to'g'ri so'z bilan to'ldiring:",
              "template": "Yangi ma'lumotda yaxshi ishlash qobiliyati ... deyiladi",
              "blanks": [
                {
                  "id": "b1",
                  "answer": "umumlashtirish"
                }
              ],
              "pool": [
                "umumlashtirish",
                "yodlash",
                "qaytarish"
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai09-k1",
              "title": "Yodlash va umumlashtirish",
              "body": "Model o'qitish ma'lumotini yodlab qolishi va yangi matnda xato qilishi mumkin. Yaxshi model ko'rgan misollarni yodlamasdan, qoidani umumlashtirishi kerak. O'qitish va sinov natijalari orasidagi katta farq ortiqcha mosla"
            },
            {
              "id": "ai09-k2",
              "title": "Nima uchun?",
              "body": "Farq katta bo'lsa, model yangi ma'lumotga ko'chira olmayapti."
            }
          ]
        }
      ]
    },
    {
      "id": "s3",
      "ord": 2,
      "title": "Ma'lumot va tokenlar",
      "lessons": [
        {
          "id": "ai10",
          "ord": 0,
          "title": "Tokenlar",
          "tldr": "Model matnni so'z emas, token deb ataladigan kichik bo'laklarga ajratadi.",
          "hook": "Matn qanday qismlarga bo'linib, raqamga aylanadi",
          "meaning": "Bu dars ma'lumot va tokenlar bo'limida muhim poydevor bo'ladi.",
          "objective": "Tokenlar",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Tokenlar",
              "body": "Token butun so'z, so'z qismi yoki bitta belgi bo'lishi mumkin. Masalan, «o'qitish» bir necha tokena bo'linishi mumkin. Bu usul kamdan-kam uchraydigan so'zlarni ham ifodalashga yordam beradi."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Tokenlar — ko'rsatkichlar",
              "items": [
                {
                  "label": "Oddiy so'z",
                  "value": 1
                },
                {
                  "label": "Murakkab so'z",
                  "value": 3
                },
                {
                  "label": "Belgi",
                  "value": 1
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai10-mcq",
              "prompt": "Nega model butun so'z o'rniga tokenlardan foydalanadi?",
              "options": [
                {
                  "id": "o1",
                  "text": "Kam uchraydigan va yangi so'zlarni ifodalash uchun"
                },
                {
                  "id": "o2",
                  "text": "Faqat tezroq bo'lishi uchun"
                },
                {
                  "id": "o3",
                  "text": "Lug'atni kichraytirish uchun"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "order",
              "id": "ai10-order",
              "prompt": "Qadamlarni to'g'ri tartibda joylashtiring:",
              "steps": [
                {
                  "id": "st1",
                  "text": "Matnni bo'laklarga ajratish"
                },
                {
                  "id": "st2",
                  "text": "Har tokenga ID berish"
                },
                {
                  "id": "st3",
                  "text": "ID larga vektor bog'lash"
                }
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai10-k1",
              "title": "Tokenlar",
              "body": "Model matnni so'z emas, token deb ataladigan kichik bo'laklarga ajratadi. Token butun so'z, so'z qismi yoki bitta belgi bo'lishi mumkin. Masalan, «o'qitish» bir necha tokena bo'linishi mumkin. Bu usul kamdan-kam uc"
            },
            {
              "id": "ai10-k2",
              "title": "Nima uchun?",
              "body": "Bo'laklarga ajratish lug'at cheklovini yengib o'tadi."
            }
          ]
        },
        {
          "id": "ai11",
          "ord": 1,
          "title": "Token ID va lug'at",
          "tldr": "Har bir token lug'atdagi o'z raqamli identifikatoriga ega.",
          "hook": "Matn qanday qismlarga bo'linib, raqamga aylanadi",
          "meaning": "Bu dars ma'lumot va tokenlar bo'limida muhim poydevor bo'ladi.",
          "objective": "Token ID va lug'at",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Token ID va lug'at",
              "body": "Model satrlar bilan ishlamaydi: har bir token oldindan tuzilgan lug'atdagi butun son bilan almashtiriladi. Shu sababli «token soni» hisoblanadi va kontekst oynasi aynan tokenlar bilan o'lchanadi."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Token ID va lug'at — ko'rsatkichlar",
              "items": [
                {
                  "label": "token → ID",
                  "value": 100
                },
                {
                  "label": "Boshqa",
                  "value": 10
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai11-mcq",
              "prompt": "«Kontekst 4096 token» nimalarni anglatadi?",
              "options": [
                {
                  "id": "o1",
                  "text": "Bir vaqtda 4096 token ko'rishi"
                },
                {
                  "id": "o2",
                  "text": "4096 ta so'z yodlashi"
                },
                {
                  "id": "o3",
                  "text": "4096 ta dars"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "cloze",
              "id": "ai11-cloze",
              "prompt": "Bo'sh joyni to'g'ri so'z bilan to'ldiring:",
              "template": "Har bir token lug'atda o'z ... ga ega",
              "blanks": [
                {
                  "id": "b1",
                  "answer": "ID raqamiga"
                }
              ],
              "pool": [
                "ID raqamiga",
                "rangiga",
                "o'qish tezligiga"
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai11-k1",
              "title": "Token ID va lug'at",
              "body": "Har bir token lug'atdagi o'z raqamli identifikatoriga ega. Model satrlar bilan ishlamaydi: har bir token oldindan tuzilgan lug'atdagi butun son bilan almashtiriladi. Shu sababli «token soni» hisoblan"
            },
            {
              "id": "ai11-k2",
              "title": "Nima uchun?",
              "body": "Kontekst oynasi kiritishdagi tokenlar chegarasidir."
            }
          ]
        },
        {
          "id": "ai12",
          "ord": 2,
          "title": "To'plamni tozalash",
          "tldr": "Sifatli ma'lumot model sifatining eng muhim omilidir.",
          "hook": "Matn qanday qismlarga bo'linib, raqamga aylanadi",
          "meaning": "Bu dars ma'lumot va tokenlar bo'limida muhim poydevor bo'ladi.",
          "objective": "To'plamni tozalash",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "To'plamni tozalash",
              "body": "Takroriy, xatoli yoki ziddiyatli matnlar modelni chalkashtiradi. O'qitishdan oldin ma'lumot filtrlanadi, takrorlar olib tashlanadi va manbalar muvozanatlanadi."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "To'plamni tozalash — ko'rsatkichlar",
              "items": [
                {
                  "label": "Xom ma'lumot",
                  "value": 100
                },
                {
                  "label": "Tozalangan",
                  "value": 60
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai12-mcq",
              "prompt": "Qaysi ma'lumot o'qitish uchun foydaliroq?",
              "options": [
                {
                  "id": "o1",
                  "text": "Tekshirilgan, xilisiz matn"
                },
                {
                  "id": "o2",
                  "text": "Bir xil gap 1000 marta takrorlangan"
                },
                {
                  "id": "o3",
                  "text": "Tasodifiy belgilar"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "order",
              "id": "ai12-order",
              "prompt": "Qadamlarni to'g'ri tartibda joylashtiring:",
              "steps": [
                {
                  "id": "st1",
                  "text": "Takrorlarni olib tashlash"
                },
                {
                  "id": "st2",
                  "text": "Xatoli matnlarni filtrlash"
                },
                {
                  "id": "st3",
                  "text": "Manbalarni muvozanatlash"
                }
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai12-k1",
              "title": "To'plamni tozalash",
              "body": "Sifatli ma'lumot model sifatining eng muhim omilidir. Takroriy, xatoli yoki ziddiyatli matnlar modelni chalkashtiradi. O'qitishdan oldin ma'lumot filtrlanadi, takrorlar olib tashlanadi va manbal"
            },
            {
              "id": "ai12-k2",
              "title": "Nima uchun?",
              "body": "Xilma-xil va ishonchli ma'lumot umumlashtirishni yaxshilaydi."
            }
          ]
        },
        {
          "id": "ai13",
          "ord": 3,
          "title": "Bo'lish va sinov",
          "tldr": "Ma'lumotni o'qitish va sinov qismlariga ajratish halol baholash uchun kerak.",
          "hook": "Matn qanday qismlarga bo'linib, raqamga aylanadi",
          "meaning": "Bu dars ma'lumot va tokenlar bo'limida muhim poydevor bo'ladi.",
          "objective": "Bo'lish va sinov",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Bo'lish va sinov",
              "body": "Agar model sinovda ko'rgan matnni o'qitishda ham ko'rgan bo'lsa, natija aldamchi bo'ladi. Shuning uchun sinov qismi modelga umuman ko'rsatilmaydi."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Bo'lish va sinov — ko'rsatkichlar",
              "items": [
                {
                  "label": "O'qitish 90%",
                  "value": 90
                },
                {
                  "label": "Sinov 10%",
                  "value": 10
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai13-mcq",
              "prompt": "Sinov to'plami nega o'qitishda ishlatilmaydi?",
              "options": [
                {
                  "id": "o1",
                  "text": "Yangi matndagi haqiqiy sifatni o'lchash uchun"
                },
                {
                  "id": "o2",
                  "text": "Kursni tezroq tugatish uchun"
                },
                {
                  "id": "o3",
                  "text": "Tokenlarni kamaytirish uchun"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "cloze",
              "id": "ai13-cloze",
              "prompt": "Bo'sh joyni to'g'ri so'z bilan to'ldiring:",
              "template": "Sinov ma'lumoti modelga ... bo'lishi shart",
              "blanks": [
                {
                  "id": "b1",
                  "answer": "ko'rinmagan"
                }
              ],
              "pool": [
                "ko'rinmagan",
                "tanish",
                "takrorlangan"
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai13-k1",
              "title": "Bo'lish va sinov",
              "body": "Ma'lumotni o'qitish va sinov qismlariga ajratish halol baholash uchun kerak. Agar model sinovda ko'rgan matnni o'qitishda ham ko'rgan bo'lsa, natija aldamchi bo'ladi. Shuning uchun sinov qismi modelga umuman ko'rsatil"
            },
            {
              "id": "ai13-k2",
              "title": "Nima uchun?",
              "body": "Ko'rinmagan ma'lumotdagi natija umumlashtirish qobiliyatini ko'rsatadi."
            }
          ]
        },
        {
          "id": "ai14",
          "ord": 4,
          "title": "Ko'p tillilik",
          "tldr": "O'zbekcha matn kamroq bo'lsa, model uni yomonroq o'zlashtirishi mumkin.",
          "hook": "Matn qanday qismlarga bo'linib, raqamga aylanadi",
          "meaning": "Bu dars ma'lumot va tokenlar bo'limida muhim poydevor bo'ladi.",
          "objective": "Ko'p tillilik",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Ko'p tillilik",
              "body": "Til resurslari teng taqsimlanmagan. Agar o'zbekcha korpus kichik bo'lsa, model o'zbek tilida kamroq ishonchli javob beradi. Mentor tomonidan yozilgan sifatli o'zbek kontenti bu bo'shliqni to'ldiradi."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Ko'p tillilik — ko'rsatkichlar",
              "items": [
                {
                  "label": "Inglizcha",
                  "value": 90
                },
                {
                  "label": "O'zbekcha",
                  "value": 35
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai14-mcq",
              "prompt": "O'zbekcha kontent yetishmasligining asosiy oqibati nima?",
              "options": [
                {
                  "id": "o1",
                  "text": "Til sifati va aniqligi pasayishi"
                },
                {
                  "id": "o2",
                  "text": "Elektr energiyasi ko'p sarflanishi"
                },
                {
                  "id": "o3",
                  "text": "Ekran o'lchami o'zgarishi"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "order",
              "id": "ai14-order",
              "prompt": "Qadamlarni to'g'ri tartibda joylashtiring:",
              "steps": [
                {
                  "id": "st1",
                  "text": "Manbalarni yig'ish"
                },
                {
                  "id": "st2",
                  "text": "Mentor tekshiruvidan o'tkazish"
                },
                {
                  "id": "st3",
                  "text": "Tokenlash va o'qitish"
                }
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai14-k1",
              "title": "Ko'p tillilik",
              "body": "O'zbekcha matn kamroq bo'lsa, model uni yomonroq o'zlashtirishi mumkin. Til resurslari teng taqsimlanmagan. Agar o'zbekcha korpus kichik bo'lsa, model o'zbek tilida kamroq ishonchli javob beradi. Mentor tomonidan"
            },
            {
              "id": "ai14-k2",
              "title": "Nima uchun?",
              "body": "Kam ma'lumot til qoidalarini yetarli o'rganishga to'sqinlik qiladi."
            }
          ]
        }
      ]
    },
    {
      "id": "s4",
      "ord": 3,
      "title": "Neyron tarmoqlar ichida",
      "lessons": [
        {
          "id": "ai15",
          "ord": 0,
          "title": "Neyron va qatlamlar",
          "tldr": "Har bir qatlam kirishni o'zgartirib, keyingi qatlamga uzatadi.",
          "hook": "Qatlamlar, faollashtirish va e'tibor mexanizmi",
          "meaning": "Bu dars neyron tarmoqlar ichida bo'limida muhim poydevor bo'ladi.",
          "objective": "Neyron va qatlamlar",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Neyron va qatlamlar",
              "body": "Neyron kirishlarni vaznlar bilan ko'paytirib yig'adi va faollashtirish funksiyasi orqali natija beradi. Qatlamlar ketma-ket joylashib, oddiy bog'lanishlardan murakkab tushunchalargacha quradi."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Neyron va qatlamlar — ko'rsatkichlar",
              "items": [
                {
                  "label": "Kirish",
                  "value": 40
                },
                {
                  "label": "Yashirin qatlam",
                  "value": 75
                },
                {
                  "label": "Chiqish",
                  "value": 95
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai15-mcq",
              "prompt": "Neyron chiqishini hisoblash tartibi qaysi?",
              "options": [
                {
                  "id": "o1",
                  "text": "Vazn bilan ko'paytirish → yig'ish → faollashtirish"
                },
                {
                  "id": "o2",
                  "text": "Faqat yig'ish"
                },
                {
                  "id": "o3",
                  "text": "Tasodifiy tanlash"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "order",
              "id": "ai15-order",
              "prompt": "Qadamlarni to'g'ri tartibda joylashtiring:",
              "steps": [
                {
                  "id": "st1",
                  "text": "Kirish signali"
                },
                {
                  "id": "st2",
                  "text": "Vaznlar bilan yig'ish"
                },
                {
                  "id": "st3",
                  "text": "Faollashtirish"
                },
                {
                  "id": "st4",
                  "text": "Keyingi qatlam"
                }
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai15-k1",
              "title": "Neyron va qatlamlar",
              "body": "Har bir qatlam kirishni o'zgartirib, keyingi qatlamga uzatadi. Neyron kirishlarni vaznlar bilan ko'paytirib yig'adi va faollashtirish funksiyasi orqali natija beradi. Qatlamlar ketma-ket joylashib, oddiy"
            },
            {
              "id": "ai15-k2",
              "title": "Nima uchun?",
              "body": "Chiziqli yig'indidan so'ng chiziqsizlik qo'shiladi."
            }
          ]
        },
        {
          "id": "ai16",
          "ord": 1,
          "title": "Faollashtirish funksiyasi",
          "tldr": "Chiziqsizlik qo'shilmasa, ko'p qatlam bitta chiziqli qatlamdek ishlaydi.",
          "hook": "Qatlamlar, faollashtirish va e'tibor mexanizmi",
          "meaning": "Bu dars neyron tarmoqlar ichida bo'limida muhim poydevor bo'ladi.",
          "objective": "Faollashtirish funksiyasi",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Faollashtirish funksiyasi",
              "body": "ReLU kabi faollashtirish funksiyasi manfiy qiymatlarni nolga tushirib, murakkab bog'lanishlarni ifodalash imkonini beradi. Bu tarmoqqa egri qaror chegaralarini chizishga yordam beradi."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Faollashtirish funksiyasi — ko'rsatkichlar",
              "items": [
                {
                  "label": "Chiziqli yo'q",
                  "value": 20
                },
                {
                  "label": "ReLU bilan",
                  "value": 88
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai16-mcq",
              "prompt": "Faollashtirishsiz 10 ta qatlam nimaga teng bo'ladi?",
              "options": [
                {
                  "id": "o1",
                  "text": "Bitta chiziqli o'zgarishga"
                },
                {
                  "id": "o2",
                  "text": "10 ta mustaqil modelga"
                },
                {
                  "id": "o3",
                  "text": "Hech narsaga"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "cloze",
              "id": "ai16-cloze",
              "prompt": "Bo'sh joyni to'g'ri so'z bilan to'ldiring:",
              "template": "Faollashtirish tarmoqqa ... qo'shadi",
              "blanks": [
                {
                  "id": "b1",
                  "answer": "chiziqsizlik"
                }
              ],
              "pool": [
                "chiziqsizlik",
                "xotira",
                "rang"
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai16-k1",
              "title": "Faollashtirish funksiyasi",
              "body": "Chiziqsizlik qo'shilmasa, ko'p qatlam bitta chiziqli qatlamdek ishlaydi. ReLU kabi faollashtirish funksiyasi manfiy qiymatlarni nolga tushirib, murakkab bog'lanishlarni ifodalash imkonini beradi. Bu tarmoqqa egri "
            },
            {
              "id": "ai16-k2",
              "title": "Nima uchun?",
              "body": "Chiziqli o'zgarishlarning kompozitsiyasi yana chiziqli bo'ladi."
            }
          ]
        },
        {
          "id": "ai17",
          "ord": 2,
          "title": "E'tibor (attention)",
          "tldr": "E'tibor mexanizmi gapning qaysi qismlari bir-biriga bog'liqligini topadi.",
          "hook": "Qatlamlar, faollashtirish va e'tibor mexanizmi",
          "meaning": "Bu dars neyron tarmoqlar ichida bo'limida muhim poydevor bo'ladi.",
          "objective": "E'tibor (attention)",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "E'tibor (attention)",
              "body": "«U kitobni o'qidi, chunki u qiziqarli edi» jumlasida ikkinchi «u» «kitob»ga ishora qiladi. Attention har bir tokenga boshqa tokenlar bilan bog'lanish balli berib, ma'noni aniqlashtiradi."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "E'tibor (attention) — ko'rsatkichlar",
              "items": [
                {
                  "label": "kitob ↔ u",
                  "value": 92
                },
                {
                  "label": "u ↔ quyosh",
                  "value": 8
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai17-mcq",
              "prompt": "Attention ning asosiy vazifasi nima?",
              "options": [
                {
                  "id": "o1",
                  "text": "Tokenlar orasidagi bog'lanishni aniqlash"
                },
                {
                  "id": "o2",
                  "text": "Matnni tarjima qilish"
                },
                {
                  "id": "o3",
                  "text": "Rasm chizish"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "order",
              "id": "ai17-order",
              "prompt": "Qadamlarni to'g'ri tartibda joylashtiring:",
              "steps": [
                {
                  "id": "st1",
                  "text": "So'rov (query)"
                },
                {
                  "id": "st2",
                  "text": "Kalit (key) bilan moslik"
                },
                {
                  "id": "st3",
                  "text": "Qiymat (value) ni yig'ish"
                }
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai17-k1",
              "title": "E'tibor (attention)",
              "body": "E'tibor mexanizmi gapning qaysi qismlari bir-biriga bog'liqligini topadi. «U kitobni o'qidi, chunki u qiziqarli edi» jumlasida ikkinchi «u» «kitob»ga ishora qiladi. Attention har bir tokenga boshqa tokenlar bilan b"
            },
            {
              "id": "ai17-k2",
              "title": "Nima uchun?",
              "body": "Ko'p boshli e'tibor turli masofadagi bog'lanishlarni bir vaqtda ko'radi."
            }
          ]
        },
        {
          "id": "ai18",
          "ord": 3,
          "title": "Ko'p boshli e'tibor",
          "tldr": "Bir nechta e'tibor boshi matnni turli nuqtai nazardan ko'radi.",
          "hook": "Qatlamlar, faollashtirish va e'tibor mexanizmi",
          "meaning": "Bu dars neyron tarmoqlar ichida bo'limida muhim poydevor bo'ladi.",
          "objective": "Ko'p boshli e'tibor",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Ko'p boshli e'tibor",
              "body": "Bir bosh grammatik bog'lanishni, ikkinchisi ma'no bog'lanishini, uchinchisi esa uzoq masofadagi ishorani kuzatishi mumkin. Natijalar birlashtirilib boyroq ifoda hosil qilinadi."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Ko'p boshli e'tibor — ko'rsatkichlar",
              "items": [
                {
                  "label": "Bosh 1: grammatika",
                  "value": 40
                },
                {
                  "label": "Bosh 2: ma'no",
                  "value": 35
                },
                {
                  "label": "Bosh 3: ishora",
                  "value": 25
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai18-mcq",
              "prompt": "Nega bir nechta e'tibor boshi ishlatiladi?",
              "options": [
                {
                  "id": "o1",
                  "text": "Turli xil bog'lanishlarni bir vaqtda ushlash uchun"
                },
                {
                  "id": "o2",
                  "text": "Faqat hisobni tezlashtirish uchun"
                },
                {
                  "id": "o3",
                  "text": "Lug'atni oshirish uchun"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "cloze",
              "id": "ai18-cloze",
              "prompt": "Bo'sh joyni to'g'ri so'z bilan to'ldiring:",
              "template": "Har bir e'tibor boshi ... ni kuzatadi",
              "blanks": [
                {
                  "id": "b1",
                  "answer": "o'z bog'lanish turini"
                }
              ],
              "pool": [
                "o'z bog'lanish turini",
                "faqat birinchi so'zni",
                "ehtimollikni"
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai18-k1",
              "title": "Ko'p boshli e'tibor",
              "body": "Bir nechta e'tibor boshi matnni turli nuqtai nazardan ko'radi. Bir bosh grammatik bog'lanishni, ikkinchisi ma'no bog'lanishini, uchinchisi esa uzoq masofadagi ishorani kuzatishi mumkin. Natijalar birlash"
            },
            {
              "id": "ai18-k2",
              "title": "Nima uchun?",
              "body": "Har bir bosh o'ziga xos munosabat turini o'rganadi."
            }
          ]
        }
      ]
    },
    {
      "id": "s5",
      "ord": 4,
      "title": "Vektorlar va ma'no",
      "lessons": [
        {
          "id": "ai19",
          "ord": 0,
          "title": "Embedding: so'zning koordinatasi",
          "tldr": "Ma'nodosh so'zlar ko'p o'lchamli fazoda yonma-yon joylashadi.",
          "hook": "So'zlar sonli fazoda qanday joylashadi",
          "meaning": "Bu dars vektorlar va ma'no bo'limida muhim poydevor bo'ladi.",
          "objective": "Embedding: so'zning koordinatasi",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Embedding: so'zning koordinatasi",
              "body": "Har bir token bir necha yuz yoki ming sonli vektorga aylanadi. «Olma» va «nok» vektorlari yaqin, «olma» va «vagon» esa uzoq bo'ladi. Bu yaqinlik ma'no o'xshashligini ifodalaydi."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Embedding: so'zning koordinatasi — ko'rsatkichlar",
              "items": [
                {
                  "label": "olma ↔ nok",
                  "value": 90
                },
                {
                  "label": "olma ↔ vagon",
                  "value": 15
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai19-mcq",
              "prompt": "«Olmа» va «nok» vektorlari qanday joylashadi?",
              "options": [
                {
                  "id": "o1",
                  "text": "Yaqin"
                },
                {
                  "id": "o2",
                  "text": "Uzoq"
                },
                {
                  "id": "o3",
                  "text": "Bir-biriga perpendikulyar"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "order",
              "id": "ai19-order",
              "prompt": "Qadamlarni to'g'ri tartibda joylashtiring:",
              "steps": [
                {
                  "id": "st1",
                  "text": "Tokenni ajratish"
                },
                {
                  "id": "st2",
                  "text": "Vektorga aylantirish"
                },
                {
                  "id": "st3",
                  "text": "Yaqinlikni o'lchash"
                }
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai19-k1",
              "title": "Embedding: so'zning koordinatasi",
              "body": "Ma'nodosh so'zlar ko'p o'lchamli fazoda yonma-yon joylashadi. Har bir token bir necha yuz yoki ming sonli vektorga aylanadi. «Olma» va «nok» vektorlari yaqin, «olma» va «vagon» esa uzoq bo'ladi. Bu yaqi"
            },
            {
              "id": "ai19-k2",
              "title": "Nima uchun?",
              "body": "Ikkalasi meva tushunchasiga mansub."
            }
          ]
        },
        {
          "id": "ai20",
          "ord": 1,
          "title": "Kosinus o'xshashligi",
          "tldr": "Ikki vektor orasidagi burchak ularning ma'no yaqinligini ko'rsatadi.",
          "hook": "So'zlar sonli fazoda qanday joylashadi",
          "meaning": "Bu dars vektorlar va ma'no bo'limida muhim poydevor bo'ladi.",
          "objective": "Kosinus o'xshashligi",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Kosinus o'xshashligi",
              "body": "Uzunligi har xil bo'lsa ham, yo'nalishi bir xil vektorlar ma'no jihatidan yaqin hisoblanadi. Kosinus o'xshashligi 1 ga yaqin bo'lsa — ma'nodosh, 0 ga yaqin bo'lsa — bog'liq emas."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Kosinus o'xshashligi — ko'rsatkichlar",
              "items": [
                {
                  "label": "1.0 → bir xil yo'nalish",
                  "value": 95
                },
                {
                  "label": "0.0 → bog'liq emas",
                  "value": 40
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai20-mcq",
              "prompt": "Kosinus o'xshashligi 0.92 chiqsa, bu nimalarni bildiradi?",
              "options": [
                {
                  "id": "o1",
                  "text": "Juda o'xshash ma'no"
                },
                {
                  "id": "o2",
                  "text": "Zid ma'no"
                },
                {
                  "id": "o3",
                  "text": "Umuman bog'yo'q"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "cloze",
              "id": "ai20-cloze",
              "prompt": "Bo'sh joyni to'g'ri so'z bilan to'ldiring:",
              "template": "Yo'nalishi bir xil vektorlar ... hisoblanadi",
              "blanks": [
                {
                  "id": "b1",
                  "answer": "ma'nodosh"
                }
              ],
              "pool": [
                "ma'nodosh",
                "zid",
                "teng uzunlikli"
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai20-k1",
              "title": "Kosinus o'xshashligi",
              "body": "Ikki vektor orasidagi burchak ularning ma'no yaqinligini ko'rsatadi. Uzunligi har xil bo'lsa ham, yo'nalishi bir xil vektorlar ma'no jihatidan yaqin hisoblanadi. Kosinus o'xshashligi 1 ga yaqin bo'lsa — ma'nod"
            },
            {
              "id": "ai20-k2",
              "title": "Nima uchun?",
              "body": "1 ga yaqin qiymat vektorlar deyarli bir yo'nalishda ekanini bildiradi."
            }
          ]
        },
        {
          "id": "ai21",
          "ord": 2,
          "title": "Vektor arifmetikasi",
          "tldr": "Vektorlar ustida amallar bajarib, tushunchalar munosabatini ifodalash mumkin.",
          "hook": "So'zlar sonli fazoda qanday joylashadi",
          "meaning": "Bu dars vektorlar va ma'no bo'limida muhim poydevor bo'ladi.",
          "objective": "Vektor arifmetikasi",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Vektor arifmetikasi",
              "body": "Mashhur misol: «Podshoh – Erkak + Ayol ≈ Malika». Bu shuni ko'rsatadiki, jinsiy rol farqi vektor fazoda izchil yo'nalish sifatida o'rin egallaydi."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Vektor arifmetikasi — ko'rsatkichlar",
              "items": [
                {
                  "label": "podshoh − erkak",
                  "value": 50
                },
                {
                  "label": "+ ayol ≈ malika",
                  "value": 90
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai21-mcq",
              "prompt": "«Podshoh − erkak + ayol» natijasiga qaysi tushuncha eng yaqin?",
              "options": [
                {
                  "id": "o1",
                  "text": "Malika"
                },
                {
                  "id": "o2",
                  "text": "Qal'a"
                },
                {
                  "id": "o3",
                  "text": "Toj"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "order",
              "id": "ai21-order",
              "prompt": "Qadamlarni to'g'ri tartibda joylashtiring:",
              "steps": [
                {
                  "id": "st1",
                  "text": "Boshlang'ich vektor"
                },
                {
                  "id": "st2",
                  "text": "Farq vektorini ayirish"
                },
                {
                  "id": "st3",
                  "text": "Yangi rol vektorini qo'shish"
                }
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai21-k1",
              "title": "Vektor arifmetikasi",
              "body": "Vektorlar ustida amallar bajarib, tushunchalar munosabatini ifodalash mumkin. Mashhur misol: «Podshoh – Erkak + Ayol ≈ Malika». Bu shuni ko'rsatadiki, jinsiy rol farqi vektor fazoda izchil yo'nalish sifatida o'rin egal"
            },
            {
              "id": "ai21-k2",
              "title": "Nima uchun?",
              "body": "Roldagi farq vektori qo'shilganda tegishli ma'no koordinatasi hosil bo'ladi."
            }
          ]
        },
        {
          "id": "ai22",
          "ord": 3,
          "title": "Semantik qidiruv",
          "tldr": "Qidiruv so'zlar emas, ma'no bo'yicha amalga oshirilishi mumkin.",
          "hook": "So'zlar sonli fazoda qanday joylashadi",
          "meaning": "Bu dars vektorlar va ma'no bo'limida muhim poydevor bo'ladi.",
          "objective": "Semantik qidiruv",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Semantik qidiruv",
              "body": "Foydalanuvchi «mashina qanday ishlaydi» deb yozsa, matnda «avtomobil dvigateli» bor hujjat ham topiladi. Ikkala matn vektorlari yaqin bo'lgani uchun kalit so'z mos kelmasa ham natija chiqadi."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Semantik qidiruv — ko'rsatkichlar",
              "items": [
                {
                  "label": "Kalit so'z",
                  "value": 45
                },
                {
                  "label": "Vektor qidiruv",
                  "value": 92
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai22-mcq",
              "prompt": "Semantik qidiruv kalit-so'z qidiruvdan nimasi bilan farq qiladi?",
              "options": [
                {
                  "id": "o1",
                  "text": "Ma'no yaqinligini tushunadi"
                },
                {
                  "id": "o2",
                  "text": "Faqat harf sonini sanaydi"
                },
                {
                  "id": "o3",
                  "text": "Faqat sarlavhalarni ko'radi"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "cloze",
              "id": "ai22-cloze",
              "prompt": "Bo'sh joyni to'g'ri so'z bilan to'ldiring:",
              "template": "Vektor qidiruv ... bo'yicha ishlaydi",
              "blanks": [
                {
                  "id": "b1",
                  "answer": "ma'no yaqinligi"
                }
              ],
              "pool": [
                "ma'no yaqinligi",
                "harf tartibi",
                "fayl hajmi"
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai22-k1",
              "title": "Semantik qidiruv",
              "body": "Qidiruv so'zlar emas, ma'no bo'yicha amalga oshirilishi mumkin. Foydalanuvchi «mashina qanday ishlaydi» deb yozsa, matnda «avtomobil dvigateli» bor hujjat ham topiladi. Ikkala matn vektorlari yaqin bo'lga"
            },
            {
              "id": "ai22-k2",
              "title": "Nima uchun?",
              "body": "Vektorlar sinonim va bog'liq tushunchalarni topishga imkon beradi."
            }
          ]
        },
        {
          "id": "ai23",
          "ord": 4,
          "title": "O'lchamlar soni",
          "tldr": "Vektor o'lchami ko'paysa ma'no boyroq ifodalanadi, lekin hisob og'irlashadi.",
          "hook": "So'zlar sonli fazoda qanday joylashadi",
          "meaning": "Bu dars vektorlar va ma'no bo'limida muhim poydevor bo'ladi.",
          "objective": "O'lchamlar soni",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "O'lchamlar soni",
              "body": "Kichik vektorlar tez, ammo nozik farqlarni ushlay olmaydi. Katta vektorlar ko'proq xususiyatni saqlaydi, lekin xotira va hisoblash talabi oshadi. Bu muvozanat tanlovidir."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "O'lchamlar soni — ko'rsatkichlar",
              "items": [
                {
                  "label": "128 → tez",
                  "value": 40
                },
                {
                  "label": "768 → muvozanat",
                  "value": 80
                },
                {
                  "label": "4096 → aniq",
                  "value": 98
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai23-mcq",
              "prompt": "Vektor o'lchamini oshirishning asosiy narxi nima?",
              "options": [
                {
                  "id": "o1",
                  "text": "Xotira va hisoblash ko'payishi"
                },
                {
                  "id": "o2",
                  "text": "Til o'zgarishi"
                },
                {
                  "id": "o3",
                  "text": "Ma'lumot yo'qolishi"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "order",
              "id": "ai23-order",
              "prompt": "Qadamlarni to'g'ri tartibda joylashtiring:",
              "steps": [
                {
                  "id": "st1",
                  "text": "O'lcham tanlash"
                },
                {
                  "id": "st2",
                  "text": "Sifatni sinash"
                },
                {
                  "id": "st3",
                  "text": "Tezlik bilan muvozanatlash"
                }
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai23-k1",
              "title": "O'lchamlar soni",
              "body": "Vektor o'lchami ko'paysa ma'no boyroq ifodalanadi, lekin hisob og'irlashadi. Kichik vektorlar tez, ammo nozik farqlarni ushlay olmaydi. Katta vektorlar ko'proq xususiyatni saqlaydi, lekin xotira va hisoblash talabi os"
            },
            {
              "id": "ai23-k2",
              "title": "Nima uchun?",
              "body": "Har bir token uchun ko'proq son saqlanadi va ko'paytirishlar soni oshadi."
            }
          ]
        }
      ]
    },
    {
      "id": "s6",
      "ord": 5,
      "title": "Amaliy mashq: matn tahlili",
      "lessons": [
        {
          "id": "ai24",
          "ord": 0,
          "title": "Matnni bo'laklash amaliyoti",
          "tldr": "O'zbekcha gapni tokenlarga ajratib, naqshni kuzatamiz.",
          "hook": "O'zbekcha matnda naqsh topish va tekshirish",
          "meaning": "Bu dars amaliy mashq: matn tahlili bo'limida muhim poydevor bo'ladi.",
          "objective": "Matnni bo'laklash amaliyoti",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Matnni bo'laklash amaliyoti",
              "body": "«O'quvchi darslikni o'qidi» gapida bo'laklar soni va tartibi muhim. Qo'shimchalar alohida token bo'lishi mumkin; bu modelga o'zbek tilining aglyutinativ tuzilmasini tushunishga yordam beradi."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Matnni bo'laklash amaliyoti — ko'rsatkichlar",
              "items": [
                {
                  "label": "O'quvchi",
                  "value": 1
                },
                {
                  "label": "darslik",
                  "value": 1
                },
                {
                  "label": "-ni",
                  "value": 1
                },
                {
                  "label": "o'qidi",
                  "value": 1
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai24-mcq",
              "prompt": "«darslikni» so'zi nechta asosiy ma'no qismiga ega?",
              "options": [
                {
                  "id": "o1",
                  "text": "Ikkita: asos + qo'shimcha"
                },
                {
                  "id": "o2",
                  "text": "Bittaga ham bo'lmaydi"
                },
                {
                  "id": "o3",
                  "text": "To'rtta"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "order",
              "id": "ai24-order",
              "prompt": "Qadamlarni to'g'ri tartibda joylashtiring:",
              "steps": [
                {
                  "id": "st1",
                  "text": "Gapni ajratish"
                },
                {
                  "id": "st2",
                  "text": "Qo'shimchalarni belgilash"
                },
                {
                  "id": "st3",
                  "text": "Bog'lanishni tekshirish"
                }
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai24-k1",
              "title": "Matnni bo'laklash amaliyoti",
              "body": "O'zbekcha gapni tokenlarga ajratib, naqshni kuzatamiz. «O'quvchi darslikni o'qidi» gapida bo'laklar soni va tartibi muhim. Qo'shimchalar alohida token bo'lishi mumkin; bu modelga o'zbek tilining "
            },
            {
              "id": "ai24-k2",
              "title": "Nima uchun?",
              "body": "«darslik» asosi va «-ni» qo'shimchasi ma'no va grammatik vazifani birga beradi."
            }
          ]
        },
        {
          "id": "ai25",
          "ord": 1,
          "title": "Naqshni tekshirish",
          "tldr": "Taxminni tasdiqlash uchun matnda qo'llab-quvvatlovchi misol kerak.",
          "hook": "O'zbekcha matnda naqsh topish va tekshirish",
          "meaning": "Bu dars amaliy mashq: matn tahlili bo'limida muhim poydevor bo'ladi.",
          "objective": "Naqshni tekshirish",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Naqshni tekshirish",
              "body": "«Ko'p o'qigan o'quvchi yaxshi natija beradi» degan fikrni faqat bitta gap bilan tasdiqlab bo'lmaydi. Bir necha mustaqil misol va qarama-qarshi holatlarni tekshirish kerak."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Naqshni tekshirish — ko'rsatkichlar",
              "items": [
                {
                  "label": "1-misol",
                  "value": 70
                },
                {
                  "label": "3-misol",
                  "value": 90
                },
                {
                  "label": "Qarshi misol",
                  "value": 40
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai25-mcq",
              "prompt": "Xulosa ishonchli bo'lishi uchun nima zarur?",
              "options": [
                {
                  "id": "o1",
                  "text": "Bir necha mustaqil dalil"
                },
                {
                  "id": "o2",
                  "text": "Faqat bitta misol"
                },
                {
                  "id": "o3",
                  "text": "Faqat taxmin"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "cloze",
              "id": "ai25-cloze",
              "prompt": "Bo'sh joyni to'g'ri so'z bilan to'ldiring:",
              "template": "Dalillar soni ko'paysa, xulosa ... bo'ladi",
              "blanks": [
                {
                  "id": "b1",
                  "answer": "ishonchliroq"
                }
              ],
              "pool": [
                "ishonchliroq",
                "qisqaroq",
                "noaniqroq"
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai25-k1",
              "title": "Naqshni tekshirish",
              "body": "Taxminni tasdiqlash uchun matnda qo'llab-quvvatlovchi misol kerak. «Ko'p o'qigan o'quvchi yaxshi natija beradi» degan fikrni faqat bitta gap bilan tasdiqlab bo'lmaydi. Bir necha mustaqil misol va qarama-qars"
            },
            {
              "id": "ai25-k2",
              "title": "Nima uchun?",
              "body": "Takrorlanuvchi va mustaqil dalillar tasodifiy bog'lanishni istisno qiladi."
            }
          ]
        },
        {
          "id": "ai26",
          "ord": 2,
          "title": "Noto'g'ri bog'lanishni topish",
          "tldr": "Korrelatsiya doimo sabab-oqibat degani emas.",
          "hook": "O'zbekcha matnda naqsh topish va tekshirish",
          "meaning": "Bu dars amaliy mashq: matn tahlili bo'limida muhim poydevor bo'ladi.",
          "objective": "Noto'g'ri bog'lanishni topish",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Noto'g'ri bog'lanishni topish",
              "body": "Yozda muzqaymoq ham, quyosh kuyishi ham ko'payadi — lekin muzqaymoq kuyishga sabab emas. Ikkalasi uchun umumiy sabab: issiq ob-havo. Bu xatoni ajrata olish muhim."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Noto'g'ri bog'lanishni topish — ko'rsatkichlar",
              "items": [
                {
                  "label": "Muzqaymoq ↑",
                  "value": 80
                },
                {
                  "label": "Issiq havo ↑",
                  "value": 95
                },
                {
                  "label": "Kuyish ↑",
                  "value": 75
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai26-mcq",
              "prompt": "«Muzqaymoq sotuvi va quyosh kuyishi birga oshadi» — to'g'ri xulosa qaysi?",
              "options": [
                {
                  "id": "o1",
                  "text": "Issiq havo ikkalasiga ham sabab"
                },
                {
                  "id": "o2",
                  "text": "Muzqaymoq kuyishga sabab"
                },
                {
                  "id": "o3",
                  "text": "Kuyish muzqaymoqqa sabab"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "order",
              "id": "ai26-order",
              "prompt": "Qadamlarni to'g'ri tartibda joylashtiring:",
              "steps": [
                {
                  "id": "st1",
                  "text": "Ikki hodisani solishtirish"
                },
                {
                  "id": "st2",
                  "text": "Umumiy sababni izlash"
                },
                {
                  "id": "st3",
                  "text": "Xulosa chiqarish"
                }
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai26-k1",
              "title": "Noto'g'ri bog'lanishni topish",
              "body": "Korrelatsiya doimo sabab-oqibat degani emas. Yozda muzqaymoq ham, quyosh kuyishi ham ko'payadi — lekin muzqaymoq kuyishga sabab emas. Ikkalasi uchun umumiy sabab: issiq ob-havo. Bu xato"
            },
            {
              "id": "ai26-k2",
              "title": "Nima uchun?",
              "body": "Umumiy yashirin omil (confounder) ikkala hodisani bir vaqtda oshiradi."
            }
          ]
        },
        {
          "id": "ai27",
          "ord": 3,
          "title": "Mentor tekshiruvi",
          "tldr": "Avtomatik javobni inson mutaxassis tekshirishi sifatni oshiradi.",
          "hook": "O'zbekcha matnda naqsh topish va tekshirish",
          "meaning": "Bu dars amaliy mashq: matn tahlili bo'limida muhim poydevor bo'ladi.",
          "objective": "Mentor tekshiruvi",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Mentor tekshiruvi",
              "body": "Model yaxshi tuzilgan, ammo milliy kontekst, atamalar yoki madaniy nozikliklarda xato qilishi mumkin. O'zbek mentorining tekshiruvi darslikni ishonchli qiladi."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Mentor tekshiruvi — ko'rsatkichlar",
              "items": [
                {
                  "label": "Avtomatik",
                  "value": 75
                },
                {
                  "label": "Mentor bilan",
                  "value": 96
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai27-mcq",
              "prompt": "Mentor tekshiruvi qaysi jihatni yaxshilaydi?",
              "options": [
                {
                  "id": "o1",
                  "text": "Mahalliy kontekst va aniqlik"
                },
                {
                  "id": "o2",
                  "text": "Server tezligi"
                },
                {
                  "id": "o3",
                  "text": "Ekran yorqinligi"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "cloze",
              "id": "ai27-cloze",
              "prompt": "Bo'sh joyni to'g'ri so'z bilan to'ldiring:",
              "template": "Mentor tekshiruvidan o'tgan kontent ... bo'ladi",
              "blanks": [
                {
                  "id": "b1",
                  "answer": "ishonchliroq"
                }
              ],
              "pool": [
                "ishonchliroq",
                "uzunroq",
                "arzonroq"
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai27-k1",
              "title": "Mentor tekshiruvi",
              "body": "Avtomatik javobni inson mutaxassis tekshirishi sifatni oshiradi. Model yaxshi tuzilgan, ammo milliy kontekst, atamalar yoki madaniy nozikliklarda xato qilishi mumkin. O'zbek mentorining tekshiruvi darslikn"
            },
            {
              "id": "ai27-k2",
              "title": "Nima uchun?",
              "body": "Inson eksperti til va madaniyat nozikliklarini baholay oladi."
            }
          ]
        }
      ]
    },
    {
      "id": "s7",
      "ord": 6,
      "title": "Xulosa va kelajak",
      "lessons": [
        {
          "id": "ai28",
          "ord": 0,
          "title": "Butun zanjir",
          "tldr": "Matn → token → vektor → e'tibor → bashorat zanjiri bir butun tizimni tashkil qiladi.",
          "hook": "O'rganganlarni birlashtirish va chegaralarni bilish",
          "meaning": "Bu dars xulosa va kelajak bo'limida muhim poydevor bo'ladi.",
          "objective": "Butun zanjir",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Butun zanjir",
              "body": "Har bir bosqich oldingisining natijasini qabul qiladi: matn tokenlarga bo'linadi, tokenlar vektorga aylanadi, e'tibor bog'lanishlarni topadi va yakunda keyingi token bashorat qilinadi."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Butun zanjir — ko'rsatkichlar",
              "items": [
                {
                  "label": "Matn",
                  "value": 20
                },
                {
                  "label": "Token",
                  "value": 40
                },
                {
                  "label": "Vektor",
                  "value": 60
                },
                {
                  "label": "E'tibor",
                  "value": 80
                },
                {
                  "label": "Bashorat",
                  "value": 100
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai28-mcq",
              "prompt": "Til modelining ishlash tartibi qaysi?",
              "options": [
                {
                  "id": "o1",
                  "text": "Token → vektor → e'tibor → bashorat"
                },
                {
                  "id": "o2",
                  "text": "Bashorat → token → matn"
                },
                {
                  "id": "o3",
                  "text": "Vektor → matn → token"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "order",
              "id": "ai28-order",
              "prompt": "Qadamlarni to'g'ri tartibda joylashtiring:",
              "steps": [
                {
                  "id": "st1",
                  "text": "Tokenlash"
                },
                {
                  "id": "st2",
                  "text": "Embedding"
                },
                {
                  "id": "st3",
                  "text": "Attention qatlamlari"
                },
                {
                  "id": "st4",
                  "text": "Keyingi token bashorati"
                }
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai28-k1",
              "title": "Butun zanjir",
              "body": "Matn → token → vektor → e'tibor → bashorat zanjiri bir butun tizimni tashkil qiladi. Har bir bosqich oldingisining natijasini qabul qiladi: matn tokenlarga bo'linadi, tokenlar vektorga aylanadi, e'tibor bog'lanishlarni topadi"
            },
            {
              "id": "ai28-k2",
              "title": "Nima uchun?",
              "body": "Ma'lumot oldindan tayyorlanadi, so'ng bog'lanishlar hisoblanadi va chiqish olinadi."
            }
          ]
        },
        {
          "id": "ai29",
          "ord": 1,
          "title": "Modelning chegaralari",
          "tldr": "Model o'qitilgan ma'lumotdan tashqarida noto'g'ri fact chiqarishi mumkin.",
          "hook": "O'rganganlarni birlashtirish va chegaralarni bilish",
          "meaning": "Bu dars xulosa va kelajak bo'limida muhim poydevor bo'ladi.",
          "objective": "Modelning chegaralari",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Modelning chegaralari",
              "body": "Model haqiqatni bilmaydi, balki ehtimoliy javobni generatsiya qiladi. Eskirgan ma'lumot yoki yetarli korpus bo'lmasa, u ishonchli ko'rinishda xato aytishi (gallyutsinatsiya) mumkin."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Modelning chegaralari — ko'rsatkichlar",
              "items": [
                {
                  "label": "Ma'lum doirada",
                  "value": 90
                },
                {
                  "label": "Noma'lum fact",
                  "value": 45
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai29-mcq",
              "prompt": "Model ishonchli ohangda noto'g'ri fakt aytganida bu nima deyiladi?",
              "options": [
                {
                  "id": "o1",
                  "text": "Gallyutsinatsiya"
                },
                {
                  "id": "o2",
                  "text": "Tokenlash"
                },
                {
                  "id": "o3",
                  "text": "Gradient"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "cloze",
              "id": "ai29-cloze",
              "prompt": "Bo'sh joyni to'g'ri so'z bilan to'ldiring:",
              "template": "Manba bilan tasdiqlanmagan javob ... bo'lishi mumkin",
              "blanks": [
                {
                  "id": "b1",
                  "answer": "xato"
                }
              ],
              "pool": [
                "xato",
                "doimo to'g'ri",
                "o'zgarmas"
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai29-k1",
              "title": "Modelning chegaralari",
              "body": "Model o'qitilgan ma'lumotdan tashqarida noto'g'ri fact chiqarishi mumkin. Model haqiqatni bilmaydi, balki ehtimoliy javobni generatsiya qiladi. Eskirgan ma'lumot yoki yetarli korpus bo'lmasa, u ishonchli ko'rinishd"
            },
            {
              "id": "ai29-k2",
              "title": "Nima uchun?",
              "body": "Ehtimoliy generatsiya haqiqiy manba bilan tasdiqlanmaganda xato paydo bo'ladi."
            }
          ]
        },
        {
          "id": "ai30",
          "ord": 2,
          "title": "O'zbek tilida AI",
          "tldr": "O'zbekcha darslik va mentorlar mahalliy AI ekotizimini kuchaytiradi.",
          "hook": "O'rganganlarni birlashtirish va chegaralarni bilish",
          "meaning": "Bu dars xulosa va kelajak bo'limida muhim poydevor bo'ladi.",
          "objective": "O'zbek tilida AI",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "O'zbek tilida AI",
              "body": "Til resurslari qanchalik boy va sifatli bo'lsa, o'sha tilda ishlaydigan tizimlar shunchalik foydali bo'ladi. Mentorlar yozgan darslar kelgusi o'zbek modellari uchun ham asos bo'la oladi."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "O'zbek tilida AI — ko'rsatkichlar",
              "items": [
                {
                  "label": "Resurs bazasi",
                  "value": 40
                },
                {
                  "label": "Sifatli darslik",
                  "value": 90
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai30-mcq",
              "prompt": "O'zbekcha sifatli kontentning asosiy qiymati nima?",
              "options": [
                {
                  "id": "o1",
                  "text": "Tilni raqamli muhitda boyitish"
                },
                {
                  "id": "o2",
                  "text": "Faqat dizaynni o'zgartirish"
                },
                {
                  "id": "o3",
                  "text": "Internet tezligini oshirish"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "order",
              "id": "ai30-order",
              "prompt": "Qadamlarni to'g'ri tartibda joylashtiring:",
              "steps": [
                {
                  "id": "st1",
                  "text": "Atamalarni bir xillashtirish"
                },
                {
                  "id": "st2",
                  "text": "Mentorlar bilan dars yozish"
                },
                {
                  "id": "st3",
                  "text": "Sifatni tekshirish"
                }
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai30-k1",
              "title": "O'zbek tilida AI",
              "body": "O'zbekcha darslik va mentorlar mahalliy AI ekotizimini kuchaytiradi. Til resurslari qanchalik boy va sifatli bo'lsa, o'sha tilda ishlaydigan tizimlar shunchalik foydali bo'ladi. Mentorlar yozgan darslar kelgus"
            },
            {
              "id": "ai30-k2",
              "title": "Nima uchun?",
              "body": "To'g'ri atama va tushunchalar kelgusi avlod tizimlariga asos bo'ladi."
            }
          ]
        },
        {
          "id": "ai31",
          "ord": 3,
          "title": "Yakuniy qiyinchilik",
          "tldr": "Bilimni amalda qo'llab, butun zanjirni mustaqil tushuntirib bering.",
          "hook": "O'rganganlarni birlashtirish va chegaralarni bilish",
          "meaning": "Bu dars xulosa va kelajak bo'limida muhim poydevor bo'ladi.",
          "objective": "Yakuniy qiyinchilik",
          "likelyConfusion": "Bashoratni haqiqat deb qabul qilmaslik kerak.",
          "pages": [
            {
              "kind": "text",
              "heading": "Yakuniy qiyinchilik",
              "body": "Endi siz token, vektor, e'tibor va bashorat qanday bog'lanishini bilasiz. Bu bilimni o'zbekcha dars yozishda, savol tuzishda va model javobini tanqidiy baholashda qo'llashingiz mumkin."
            },
            {
              "kind": "visual",
              "style": "bar-chart",
              "heading": "Yakuniy qiyinchilik — ko'rsatkichlar",
              "items": [
                {
                  "label": "Tushuncha",
                  "value": 100
                },
                {
                  "label": "Amaliyot",
                  "value": 95
                }
              ]
            }
          ],
          "practices": [
            {
              "kind": "mcq",
              "id": "ai31-mcq",
              "prompt": "Yakuniy tekshiruv: qaysi tartib TO'G'RI?",
              "options": [
                {
                  "id": "o1",
                  "text": "Tokenlash → Embedding → Attention → Bashorat"
                },
                {
                  "id": "o2",
                  "text": "Bashorat → Attention → Tokenlash"
                },
                {
                  "id": "o3",
                  "text": "Embedding → Tokenlash → Bashorat"
                }
              ],
              "correctOptionId": "o1"
            },
            {
              "kind": "cloze",
              "id": "ai31-cloze",
              "prompt": "Bo'sh joyni to'g'ri so'z bilan to'ldiring:",
              "template": "Kurs davomida eng muhim ko'nikma ... bo'ldi",
              "blanks": [
                {
                  "id": "b1",
                  "answer": "tanqidiy tushunish"
                }
              ],
              "pool": [
                "tanqidiy tushunish",
                "yodlash",
                "tezkor bosish"
              ]
            }
          ],
          "knowledgeCards": [
            {
              "id": "ai31-k1",
              "title": "Yakuniy qiyinchilik",
              "body": "Bilimni amalda qo'llab, butun zanjirni mustaqil tushuntirib bering. Endi siz token, vektor, e'tibor va bashorat qanday bog'lanishini bilasiz. Bu bilimni o'zbekcha dars yozishda, savol tuzishda va model javobi"
            },
            {
              "id": "ai31-k2",
              "title": "Nima uchun?",
              "body": "To'g'ri zanjirshu tartibda ishlaydi; har qadam keyingisi uchun kirish bo'ladi."
            }
          ]
        }
      ]
    }
  ]
}
