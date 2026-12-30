/**
 * XP VA KUNLIK CHEKLOVLAR — YAGONA MANBA (server + client bir xil qiymatni ko'radi).
 *
 * XP o'rganish HODISASIGA qarab beriladi. Savol qiyinligi hisobga OLINMAYDI —
 * javob vaqti alohida yig'iladi (`progress_questions.first_ms`).
 */

/** Birinchi marta to'g'ri yechilgan savol */
export const XP_FIRST_CORRECT = 1
/** Avval xato qilingan savol endi to'g'ri yechildi — birinchi urinish bilan teng (eksploit yo'q) */
export const XP_MISTAKE_FIXED = 1
/** Xato javob — jarima yo'q (jasorat jazolanmaydi), lekin XP ham yo'q */
export const XP_WRONG = 0

/**
 * Kunlik XP shifti hozircha o'chirilgan (`null` = kunlik cheklov yo'q).
 * Bir savoldan faqat 1 marta XP olish va `DAILY_ANSWER_CREDIT = 1000`
 * anti-farm himoyalari alohida ishlaydi.
 */
export const XP_DAILY_CAP: number | null = null

/**
 * Javoblardan kuniga olinadigan maksimal coin. Boshqa manbalar
 * (Lucky Spin, Boss, AI test) bu shiftga KIRMAYDI.
 */
export const COINS_DAILY_ANSWER_CAP = 100
