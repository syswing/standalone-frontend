
// 农历数据（1900-2100年）
const lunarInfo = [
  0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554, 0x056a0, 0x09ad0, 0x055d2,
  0x04ae0, 0x0a5b6, 0x0a4d0, 0x0d250, 0x1d255, 0x0b540, 0x0d6a0, 0x0ada2, 0x095b0, 0x14977,
  0x04970, 0x0a4b0, 0x0b4b5, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09570, 0x052f2, 0x04970,
  0x06566, 0x0d4a0, 0x0ea50, 0x06e95, 0x05ad0, 0x02b60, 0x186e3, 0x092e0, 0x1c8d7, 0x0c950,
  0x0d4a0, 0x1d8a6, 0x0b550, 0x056a0, 0x1a5b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b557,
  0x06ca0, 0x0b550, 0x15355, 0x04da0, 0x0a5d0, 0x14573, 0x052d0, 0x0a9a8, 0x0e950, 0x06aa0,
  0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05260, 0x0f263, 0x0d950, 0x05b57, 0x056a0,
  0x096d0, 0x04dd5, 0x04ad0, 0x0a4d0, 0x0d4d4, 0x0d250, 0x0d558, 0x0b540, 0x0b5a0, 0x195a6,
  0x095b0, 0x049b0, 0x0a974, 0x0a4b0, 0x0b27a, 0x06a50, 0x06d40, 0x0af46, 0x0ab60, 0x09570,
  0x04af5, 0x04970, 0x064b0, 0x074a3, 0x0ea50, 0x06b58, 0x055c0, 0x0ab60, 0x096d5, 0x092e0,
  0x0c960, 0x0d954, 0x0d4a0, 0x0da50, 0x07552, 0x056a0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5,
  0x0a950, 0x0b4a0, 0x0baa4, 0x0ad50, 0x055d9, 0x04ba0, 0x0a5b0, 0x15176, 0x052b0, 0x0a930,
  0x07954, 0x06aa0, 0x0ad50, 0x05b52, 0x04b60, 0x0a6e6, 0x0a4e0, 0x0d260, 0x0ea65, 0x0d530,
  0x05aa0, 0x076a3, 0x096d0, 0x04afb, 0x04ad0, 0x0a4d0, 0x1d0b6, 0x0d250, 0x0d520, 0x0dd45,
  0x0b5a0, 0x056d0, 0x055b2, 0x049b0, 0x0a577, 0x0a4b0, 0x0aa50, 0x1b255, 0x06d20, 0x0ada0,
]

// 天干
const Gan = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']

// 地支
const Zhi = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']

// 生肖
const Animals = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪']

// 农历月份
const lunarMonths = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊']

// 农历日期
const lunarDays = [
  '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十',
]

// 节气
const solarTerms = [
  '小寒', '大寒', '立春', '雨水', '惊蛰', '春分', '清明', '谷雨',
  '立夏', '小满', '芒种', '夏至', '小暑', '大暑', '立秋', '处暑',
  '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至',
]

// 节气精确时间（1900-2100年）
const solarTermsInfo: { [key: string]: number[] } = {
  '1900': [6, 21, 4, 19, 6, 21, 5, 21, 6, 22, 6, 22, 8, 23, 8, 24, 8, 24, 8, 24, 8, 23, 8, 22],
  // 这里应该包含更多年份的数据，为了简化示例，我们使用近似计算
}

// 公历节日
const solarHolidays: { [key: string]: string } = {
  '1-1': '元旦',
  '2-14': '情人节',
  '3-8': '妇女节',
  '3-12': '植树节',
  '4-1': '愚人节',
  '5-1': '劳动节',
  '5-4': '青年节',
  '6-1': '儿童节',
  '7-1': '建党节',
  '8-1': '建军节',
  '9-10': '教师节',
  '10-1': '国庆节',
  '12-24': '平安夜',
  '12-25': '圣诞节',
}

// 农历节日
const lunarHolidays: { [key: string]: string } = {
  '1-1': '春节',
  '1-15': '元宵节',
  '2-2': '龙抬头',
  '5-5': '端午节',
  '7-7': '七夕节',
  '7-15': '中元节',
  '8-15': '中秋节',
  '9-9': '重阳节',
  '12-8': '腊八节',
  '12-23': '小年',
}

// 星座
const constellations = [
  '水瓶座', '双鱼座', '白羊座', '金牛座', '双子座', '巨蟹座',
  '狮子座', '处女座', '天秤座', '天蝎座', '射手座', '摩羯座',
]

const constellationDates = [20, 19, 21, 21, 21, 22, 23, 23, 23, 24, 22, 22]

// 获取农历年份的闰月，0表示无闰月
function leapMonth(year: number): number {
  return lunarInfo[year - 1900] & 0xf
}

// 获取农历年份的总天数
function lunarYearDays(year: number): number {
  let sum = 348
  for (let i = 0x8000; i > 0x8; i >>= 1) {
    sum += lunarInfo[year - 1900] & i ? 1 : 0
  }
  return sum + leapDays(year)
}

// 获取农历年份闰月的天数
function leapDays(year: number): number {
  if (leapMonth(year)) {
    return lunarInfo[year - 1900] & 0x10000 ? 30 : 29
  }
  return 0
}

// 获取农历年份某月的天数
function monthDays(year: number, month: number): number {
  return lunarInfo[year - 1900] & (0x10000 >> month) ? 30 : 29
}

// 将公历日期转换为农历
function solar2lunar(date: Date): {
  year: number
  month: number
  day: number
  isLeap: boolean
  yearCyl: number
  monCyl: number
  dayCyl: number
} {
  const baseDate = new Date(1900, 0, 31)
  let offset = Math.floor((date.getTime() - baseDate.getTime()) / 86400000)

  let dayCyl = offset + 40
  let monCyl = 14

  let year = 1900
  let temp = 0
  while (year < 2100 && offset > 0) {
    temp = lunarYearDays(year)
    offset -= temp
    monCyl += 12
    year++
  }

  if (offset < 0) {
    offset += temp
    year--
    monCyl -= 12
  }

  const yearCyl = year - 1864

  const leap = leapMonth(year)
  let isLeap = false

  let month = 1
  while (month < 13 && offset > 0) {
    if (leap > 0 && month === leap + 1 && !isLeap) {
      --month
      isLeap = true
      temp = leapDays(year)
    } else {
      temp = monthDays(year, month)
    }

    if (isLeap && month === leap + 1) {
      isLeap = false
    }

    offset -= temp
    if (!isLeap) {
      monCyl++
    }
    month++
  }

  if (offset === 0 && leap > 0 && month === leap + 1) {
    if (isLeap) {
      isLeap = false
    } else {
      isLeap = true
      --month
      --monCyl
    }
  }

  if (offset < 0) {
    offset += temp
    --month
    --monCyl
  }

  return {
    year,
    month,
    day: offset + 1,
    isLeap,
    yearCyl,
    monCyl,
    dayCyl,
  }
}

// 获取农历日期字符串
export function getLunarDate(date: Date): string {
  const lunar = solar2lunar(date)
  const monthStr = lunar.isLeap ? `闰${lunarMonths[lunar.month - 1]}` : lunarMonths[lunar.month - 1]
  
  if (lunar.day === 1) {
    return `${monthStr}月`
  }
  
  return lunarDays[lunar.day - 1]
}

// 获取完整农历信息
export function getFullLunarDate(date: Date): string {
  const lunar = solar2lunar(date)
  const yearStr = `${Gan[(lunar.year - 4) % 10]}${Zhi[(lunar.year - 4) % 12]}年`
  const animalStr = Animals[(lunar.year - 4) % 12]
  const monthStr = lunar.isLeap ? `闰${lunarMonths[lunar.month - 1]}` : lunarMonths[lunar.month - 1]
  const dayStr = lunarDays[lunar.day - 1]
  
  return `${yearStr}(${animalStr}年) ${monthStr}月${dayStr}`
}

// 获取节气
export function getSolarTerm(date: Date): string | undefined {
  const year = date.getFullYear()
  const month = date.getMonth()
  const day = date.getDate()
  
  // 简化的节气计算（实际应该使用更精确的天文算法）
  const termIndex = month * 2
  const termDates = [6, 20, 4, 19, 6, 21, 5, 20, 6, 21, 6, 22, 7, 23, 8, 23, 8, 23, 8, 23, 7, 22, 7, 22]
  
  if (day === termDates[termIndex]) {
    return solarTerms[termIndex]
  }
  if (day === termDates[termIndex + 1]) {
    return solarTerms[termIndex + 1]
  }
  
  return undefined
}
const holidayAdjustments: {
  [year: number]: {
    holidays: string[]
    workdays: string[]
  }
} = {
  2024: {
    holidays: [
      '1-1', // 元旦
      '2-10', '2-11', '2-12', '2-13', '2-14', '2-15', '2-16', '2-17', // 春节
      '4-4', '4-5', '4-6', // 清明节
      '5-1', '5-2', '5-3', '5-4', '5-5', // 劳动节
      '6-10', // 端午节
      '9-15', '9-16', '9-17', // 中秋节
      '10-1', '10-2', '10-3', '10-4', '10-5', '10-6', '10-7', // 国庆节
    ],
    workdays: [
      '2-4', // 周日，春节调休
      '2-18', // 周日，春节调休
      '4-7', // 周日，清明节调休
      '4-28', // 周日，劳动节调休
      '5-11', // 周六，劳动节调休
      '9-14', // 周六，中秋节调休
      '9-29', // 周日，国庆节调休
      '10-12', // 周六，国庆节调休
    ],
  },
  // 可以根据需要添加更多年份的数据
}

export type DayStatus = 'workday' | 'weekend' | 'holiday'

export function getDayStatus(date: Date): DayStatus {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  const dayOfWeek = date.getDay()
  const dateStr = `${month}-${day}`

  const adjustments = holidayAdjustments[year]

  if (adjustments) {
    // 检查是否是调休上班日
    if (adjustments.workdays.includes(dateStr)) {
      return 'workday'
    }
    // 检查是否是法定节假日
    if (adjustments.holidays.includes(dateStr)) {
      return 'holiday'
    }
  }

  // 检查是否是周末
  if (dayOfWeek === 0 || dayOfWeek === 6) {
    return 'weekend'
  }

  // 默认是工作日
  return 'workday'
}
// 获取节日
export function getHoliday(date: Date): string | undefined {
  const month = date.getMonth() + 1
  const day = date.getDate()
  const key = `${month}-${day}`
  
  // 检查公历节日
  if (solarHolidays[key]) {
    return solarHolidays[key]
  }
  
  // 检查农历节日
  const lunar = solar2lunar(date)
  const lunarKey = `${lunar.month}-${lunar.day}`
  if (lunarHolidays[lunarKey]) {
    return lunarHolidays[lunarKey]
  }
  
  return undefined
}

// 获取星座
export function getConstellation(date: Date): string {
  const month = date.getMonth()
  const day = date.getDate()
  
  if (day < constellationDates[month]) {
    return constellations[month === 0 ? 11 : month - 1]
  }
  
  return constellations[month]
}

// 获取天干地支年
export function getYearGanzhi(year: number): string {
  const yearCyl = year - 1864
  return `${Gan[yearCyl % 10]}${Zhi[yearCyl % 12]}年`
}
