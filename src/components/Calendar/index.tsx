import React, { useState, useMemo } from 'react'
import { Box, Paper, Typography, IconButton, Grid, styled, Chip, useTheme, useMediaQuery } from '@mui/material'
import { ChevronLeft, ChevronRight, Today } from '@mui/icons-material'
import { getLunarDate, getSolarTerm, getHoliday, getConstellation } from './utils'
import useWindowSize from '../../hooks/useWindowSize'
import { getResponsiveFontSize } from '../../utils/responsiveFontSize'

const CalendarContainer = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  maxWidth: 1200,
  margin: '0 auto',
  borderRadius: theme.spacing(2),
  boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
  [theme.breakpoints.down('sm')]: {
    padding: theme.spacing(2),
  },
  [theme.breakpoints.down('xs')]: {
    padding: theme.spacing(1),
    borderRadius: theme.spacing(1),
  },
  '@media (max-width: 400px)': {
    padding: theme.spacing(1),
    borderRadius: theme.spacing(1),
  },
  '@media (max-width: 360px)': {
    padding: theme.spacing(0.5),
    borderRadius: theme.spacing(0.5),
  },
}))

const CalendarHeader = styled(Box)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: theme.spacing(3),
  flexWrap: 'wrap',
  gap: theme.spacing(2),
  [theme.breakpoints.down('sm')]: {
    marginBottom: theme.spacing(2),
  },
  '@media (max-width: 360px)': {
    marginBottom: theme.spacing(1),
    gap: theme.spacing(1),
  },
}))

const WeekDayHeader = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(7, 1fr)',
  gap: theme.spacing(1),
  marginBottom: theme.spacing(2),
  textAlign: 'center',
  [theme.breakpoints.down('sm')]: {
    gap: theme.spacing(0.5),
    marginBottom: theme.spacing(1),
  },
  '@media (max-width: 400px)': {
    gap: theme.spacing(0.25),
    marginBottom: theme.spacing(0.5),
  },
  '@media (max-width: 360px)': {
    gap: 0,
    marginBottom: theme.spacing(0.5),
  },
}))

const WeekDay = styled(Typography)(({ theme }) => ({
  fontWeight: 600,
  color: theme.palette.text.secondary,
  padding: theme.spacing(1),
  [theme.breakpoints.down('sm')]: {
    padding: theme.spacing(0.5),
  },
  '@media (max-width: 400px)': {
    padding: theme.spacing(0.25),
  },
  '@media (max-width: 360px)': {
    padding: 0,
  },
}))

const DaysGrid = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(7, 1fr)',
  gap: theme.spacing(1),
  [theme.breakpoints.down('sm')]: {
    gap: theme.spacing(0.5),
  },
  '@media (max-width: 400px)': {
    gap: theme.spacing(0.25),
  },
  '@media (max-width: 360px)': {
    gap: 0,
  },
}))

interface DayBoxProps {
  isToday?: boolean
  isCurrentMonth?: boolean
  isWeekend?: boolean
}

const DayBox = styled(Box, {
  shouldForwardProp: (prop) => !['isToday', 'isCurrentMonth', 'isWeekend'].includes(prop as string),
})<DayBoxProps>(({ theme, isToday, isCurrentMonth, isWeekend }) => ({
  aspectRatio: '1',
  padding: theme.spacing(1),
  borderRadius: theme.spacing(1),
  cursor: 'pointer',
  transition: 'all 0.3s ease',
  border: `2px solid ${isToday ? theme.palette.primary.main : 'transparent'}`,
  backgroundColor: isToday ? theme.palette.primary.light + '20' : 'transparent',
  opacity: isCurrentMonth ? 1 : 0.4,
  '&:hover': {
    backgroundColor: theme.palette.action.hover,
    transform: 'scale(1.05)',
  },
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  position: 'relative',
  [theme.breakpoints.down('sm')]: {
    padding: theme.spacing(0.5),
    borderRadius: theme.spacing(0.5),
  },
  '@media (max-width: 400px)': {
    padding: theme.spacing(0.25),
    borderRadius: theme.spacing(0.25),
    border: `1px solid ${isToday ? theme.palette.primary.main : 'transparent'}`,
  },
  '@media (max-width: 360px)': {
    padding: theme.spacing(0.125),
    borderRadius: 0,
  },
}))

const SolarDay = styled(Typography, {
  shouldForwardProp: (prop) => prop !== 'isWeekend',
})<{ isWeekend?: boolean }>(({ theme, isWeekend }) => ({
  fontWeight: 600,
  color: isWeekend ? theme.palette.error.main : theme.palette.text.primary,
}))

const LunarDay = styled(Typography)(({ theme }) => ({
  color: theme.palette.text.secondary,
  marginTop: theme.spacing(0.5),
  [theme.breakpoints.down('sm')]: {
    marginTop: theme.spacing(0.25),
  },
}))

const HolidayChip = styled(Chip)(({ theme }) => ({
  position: 'absolute',
  top: 2,
  right: 2,
  height: 16,
  '& .MuiChip-label': {
    padding: '0 4px',
  },
  [theme.breakpoints.down('sm')]: {
    height: 14,
    top: 1,
    right: 1,
    '& .MuiChip-label': {
      padding: '0 2px',
    },
  },
  // 极小屏幕优化
  '@media (max-width: 360px)': {
    height: 12,
    top: 0,
    right: 0,
    '& .MuiChip-label': {
      padding: '0 1px',
      fontSize: '7px',
    },
  },
}))

const InfoPanel = styled(Box)(({ theme }) => ({
  marginTop: theme.spacing(3),
  padding: theme.spacing(2),
  backgroundColor: theme.palette.background.default,
  borderRadius: theme.spacing(1),
  [theme.breakpoints.down('sm')]: {
    marginTop: theme.spacing(2),
    padding: theme.spacing(1.5),
  },
  '@media (max-width: 360px)': {
    marginTop: theme.spacing(1),
    padding: theme.spacing(1),
  },
}))

interface DayInfo {
  solar: number
  lunar: string
  solarTerm?: string
  holiday?: string
  isToday: boolean
  isCurrentMonth: boolean
  isWeekend: boolean
  fullDate: Date
}

const Calendar: React.FC = () => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const size = useWindowSize()
  const screenWidth = size.width || window.innerWidth

  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)

  const weekDays = ['日', '一', '二', '三', '四', '五', '六']

  // 计算响应式字体大小
  const fontSizes = useMemo(() => {
    // 针对极小屏幕（<360px）进行特殊处理
    const isExtraSmall = screenWidth < 360
    const isVerySmall = screenWidth < 400

    return {
      title: isExtraSmall ? 14 : isVerySmall ? 16 : getResponsiveFontSize(24, 18, 32, screenWidth),
      weekDay: isExtraSmall ? 9 : isVerySmall ? 10 : getResponsiveFontSize(14, 12, 16, screenWidth),
      solarDay: isExtraSmall ? 11 : isVerySmall ? 12 : getResponsiveFontSize(18, 14, 22, screenWidth),
      lunarDay: isExtraSmall ? 7 : isVerySmall ? 8 : getResponsiveFontSize(12, 10, 14, screenWidth),
      holidayChip: isExtraSmall ? 6 : isVerySmall ? 7 : getResponsiveFontSize(10, 8, 12, screenWidth),
      infoTitle: isExtraSmall ? 13 : isVerySmall ? 14 : getResponsiveFontSize(18, 16, 20, screenWidth),
      infoBody: isExtraSmall ? 10 : isVerySmall ? 11 : getResponsiveFontSize(14, 12, 16, screenWidth),
    }
  }, [screenWidth])

  // 获取当前月份的所有日期信息
  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const prevMonthLastDay = new Date(year, month, 0)

    const days: DayInfo[] = []
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // 上个月的日期
    const firstDayOfWeek = firstDay.getDay()
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const date = new Date(year, month, -i)
      days.push({
        solar: date.getDate(),
        lunar: getLunarDate(date),
        isToday: date.getTime() === today.getTime(),
        isCurrentMonth: false,
        isWeekend: date.getDay() === 0 || date.getDay() === 6,
        fullDate: date,
      })
    }

    // 当前月的日期
    for (let i = 1; i <= lastDay.getDate(); i++) {
      const date = new Date(year, month, i)
      const solarTerm = getSolarTerm(date)
      const holiday = getHoliday(date)
      days.push({
        solar: i,
        lunar: getLunarDate(date),
        solarTerm,
        holiday,
        isToday: date.getTime() === today.getTime(),
        isCurrentMonth: true,
        isWeekend: date.getDay() === 0 || date.getDay() === 6,
        fullDate: date,
      })
    }

    // 下个月的日期
    const remainingDays = 42 - days.length // 6行 x 7列
    for (let i = 1; i <= remainingDays; i++) {
      const date = new Date(year, month + 1, i)
      days.push({
        solar: i,
        lunar: getLunarDate(date),
        isToday: date.getTime() === today.getTime(),
        isCurrentMonth: false,
        isWeekend: date.getDay() === 0 || date.getDay() === 6,
        fullDate: date,
      })
    }

    return days
  }, [currentDate])

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
  }

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))
  }

  const handleToday = () => {
    setCurrentDate(new Date())
  }

  const handleDayClick = (day: DayInfo) => {
    setSelectedDate(day.fullDate)
  }

  const selectedDateInfo = useMemo(() => {
    if (!selectedDate) return null
    return {
      date: selectedDate.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long',
      }),
      lunar: getLunarDate(selectedDate),
      solarTerm: getSolarTerm(selectedDate),
      holiday: getHoliday(selectedDate),
      constellation: getConstellation(selectedDate),
    }
  }, [selectedDate])

  return (
    <CalendarContainer>
      <CalendarHeader>
        <Box
          display="flex"
          alignItems="center"
          gap={screenWidth < 360 ? 0.5 : 2}
        >
          <IconButton
            onClick={handlePrevMonth}
            size={screenWidth < 360 ? 'small' : isMobile ? 'small' : 'medium'}
            sx={screenWidth < 360 ? { padding: '4px' } : {}}
          >
            <ChevronLeft />
          </IconButton>
          <Typography
            variant={isMobile ? 'h6' : 'h5'}
            fontWeight={600}
            sx={{
              fontSize: `${fontSizes.title}px`,
              whiteSpace: 'nowrap',
            }}
          >
            {currentDate.getFullYear()}年 {currentDate.getMonth() + 1}月
          </Typography>
          <IconButton
            onClick={handleNextMonth}
            size={screenWidth < 360 ? 'small' : isMobile ? 'small' : 'medium'}
            sx={screenWidth < 360 ? { padding: '4px' } : {}}
          >
            <ChevronRight fontSize={screenWidth < 360 ? 'small' : 'medium'} />
          </IconButton>
        </Box>
        <IconButton
          onClick={handleToday}
          color="primary"
          size={screenWidth < 360 ? 'small' : isMobile ? 'small' : 'medium'}
          sx={screenWidth < 360 ? { padding: '4px' } : {}}
        >
          <Today fontSize={screenWidth < 360 ? 'small' : 'medium'} />
        </IconButton>
      </CalendarHeader>

      <WeekDayHeader>
        {weekDays.map((day, index) => (
          <WeekDay
            key={day}
            sx={{
              color: index === 0 || index === 6 ? 'error.main' : 'text.secondary',
              fontSize: `${fontSizes.weekDay}px`,
            }}
          >
            {day}
          </WeekDay>
        ))}
      </WeekDayHeader>

      <DaysGrid>
        {calendarDays.map((day, index) => (
          <DayBox
            key={index}
            isToday={day.isToday}
            isCurrentMonth={day.isCurrentMonth}
            isWeekend={day.isWeekend}
            onClick={() => handleDayClick(day)}
          >
            {(day.holiday || day.solarTerm) && (
              <HolidayChip
                label={day.holiday || day.solarTerm}
                size="small"
                color={day.holiday ? 'error' : 'primary'}
                sx={{ fontSize: `${fontSizes.holidayChip}px` }}
              />
            )}
            <SolarDay
              isWeekend={day.isWeekend}
              sx={{ fontSize: `${fontSizes.solarDay}px` }}
            >
              {day.solar}
            </SolarDay>
            <LunarDay sx={{ fontSize: `${fontSizes.lunarDay}px` }}>{day.lunar}</LunarDay>
          </DayBox>
        ))}
      </DaysGrid>

      {selectedDateInfo && (
        <InfoPanel>
          <Typography
            variant="h6"
            gutterBottom
            sx={{ fontSize: `${fontSizes.infoTitle}px` }}
          >
            日期详情
          </Typography>
          <Grid
            container
            spacing={2}
          >
            <Grid
              item
              xs={12}
              sm={6}
            >
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ fontSize: `${fontSizes.infoBody}px` }}
              >
                公历：{selectedDateInfo.date}
              </Typography>
            </Grid>
            <Grid
              item
              xs={12}
              sm={6}
            >
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ fontSize: `${fontSizes.infoBody}px` }}
              >
                农历：{selectedDateInfo.lunar}
              </Typography>
            </Grid>
            <Grid
              item
              xs={12}
              sm={6}
            >
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ fontSize: `${fontSizes.infoBody}px` }}
              >
                星座：{selectedDateInfo.constellation}
              </Typography>
            </Grid>
            {selectedDateInfo.solarTerm && (
              <Grid
                item
                xs={12}
                sm={6}
              >
                <Typography
                  variant="body2"
                  color="primary"
                  sx={{ fontSize: `${fontSizes.infoBody}px` }}
                >
                  节气：{selectedDateInfo.solarTerm}
                </Typography>
              </Grid>
            )}
            {selectedDateInfo.holiday && (
              <Grid
                item
                xs={12}
              >
                <Typography
                  variant="body2"
                  color="error"
                  sx={{ fontSize: `${fontSizes.infoBody}px` }}
                >
                  节日：{selectedDateInfo.holiday}
                </Typography>
              </Grid>
            )}
          </Grid>
        </InfoPanel>
      )}
    </CalendarContainer>
  )
}

export default Calendar
