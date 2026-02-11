import { createSlice } from '@reduxjs/toolkit'

export const bingPicSlice = createSlice({
  name: 'bingPic',
  initialState: {
    bingUrl: 'https://cn.bing.com',
    bingPic: {
      images: [] as any,
    },
    current: 0,
    last: 0,
  },
  reducers: {
    setBingPic: (state, action) => {
      ((state.bingPic = action.payload), (state.last = state.bingPic.images?.length))
    },
    nextPic: (state, action) => {
      if (state.current < state.last - 1) {
        state.current++
      }
    },
    frontPic: (state, action) => {
      if (state.current > 0) {
        state.current--
      }
    },
    // 在现有的 slice 中添加 reducer
    setCurrentPic: (state, action) => {
      state.current = action.payload
    },
  },
})

// Action creators are generated for each case reducer function
export const { setBingPic, nextPic, frontPic, setCurrentPic } = bingPicSlice.actions

export default bingPicSlice.reducer
