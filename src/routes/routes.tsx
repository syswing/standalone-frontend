import React, { lazy, Suspense } from 'react'
import { Navigate } from 'react-router-dom'
import { CircularProgress, Box } from '@mui/material'

// 懒加载组件
const Dashboard = lazy(() => import('../pages/Dashboard'))
const QQMusic = lazy(() => import('../pages/QQMusic'))
const Songlist = lazy(() => import('../pages/QQMusic/Songlist'))
const UserInfo = lazy(() => import('../pages/QQMusic/userInfo'))
const Info = lazy(() => import('../pages/QQMusic/Info'))
const Blog = lazy(() => import('../pages/Dashboard/Blog'))
const About = lazy(() => import('../pages/Dashboard/About'))
const BlogMd = lazy(() => import('../pages/Dashboard/Blog/BlogMd'))
const Sakura = lazy(() => import('../pages/Dashboard/Sakura'))
const BackEnd = lazy(() => import('../pages/BackEnd'))
const Study = lazy(() => import('../pages/Dashboard/Study'))
const Layout = lazy(() => import('../pages/Layout'))
const Articles = lazy(() => import('../pages/Dashboard/Articles'))
const ArticleContent = lazy(() => import('../pages/Dashboard/Articles/ArticleContent'))
const ManagementLayout = lazy(() => import('../pages/ManagementLayout'))
const WriteMd = lazy(() => import('../pages/ManagementLayout/WriteMd'))
const MdList = lazy(() => import('../pages/ManagementLayout/MdList'))
const Tags = lazy(() => import('../pages/ManagementLayout/Tags'))
const Pic = lazy(() => import('../pages/ManagementLayout/Pic'))
const Resume = lazy(() => import('../pages/Resume'))
const Components = lazy(() => import('../pages/Components'))
const Routes = lazy(() => import('../pages/ManagementLayout/Routes'))
const Ocr = lazy(() => import('../pages/ManagementLayout/Ocr'))
const Comments = lazy(() => import('pages/ManagementLayout/Comments'))
const DeepseekChat = lazy(() => import('components/DeepseekChat'))
const Login = lazy(() => import('pages/Login'))
const DstServer = lazy(() => import('pages/dstServer/dstServer'))
const Player = lazy(() => import('pages/ManagementLayout/Player'))
const MusicManagement = lazy(() => import('pages/ManagementLayout/Music'))
const MusicPlayer = lazy(() => import('pages/Layout/MusicPlayer'))
const Calendar = lazy(() => import('components/Calendar'))

// 加载中组件
const LoadingFallback = () => (
  <Box
    display="flex"
    justifyContent="center"
    alignItems="center"
    minHeight="100vh"
  >
    <CircularProgress />
  </Box>
)

// 懒加载包装器
const LazyComponent = ({ component: Component }: { component: React.LazyExoticComponent<any> }) => (
  <Suspense fallback={<LoadingFallback />}>
    <Component />
  </Suspense>
)

export const managementMenu = [
  {
    path: '/management/MdList',
    title: '日志管理',
    element: <LazyComponent component={MdList} />,
  },
  {
    path: '/management/tags',
    title: '标签管理',
    element: <LazyComponent component={Tags} />,
  },
  {
    path: '/management/pic',
    title: '图片管理',
    element: <LazyComponent component={Pic} />,
  },
  {
    path: '/management/routes',
    title: '路由管理',
    element: <LazyComponent component={Routes} />,
  },
  {
    path: '/management/comments',
    title: '评论管理',
    element: <LazyComponent component={Comments} />,
  },
  {
    path: '/management/ocr',
    title: 'ocr',
    element: <LazyComponent component={Ocr} />,
  },
  {
    path: '/management/deepseek',
    title: 'deepseek',
    element: <LazyComponent component={DeepseekChat} />,
  },
  {
    path: '/management/components',
    title: '组件管理',
    element: <LazyComponent component={Components} />,
  },
  {
    path: '/management/player',
    title: '播放器',
    element: <LazyComponent component={Player} />,
  },
  {
    path: '/management/music',
    title: '音乐管理',
    element: <LazyComponent component={MusicManagement} />,
  },
  {
    path: '/management/calendar',
    title: '万年历',
    element: <LazyComponent component={Calendar} />,
  }
]

const routes = [
  {
    path: '/',
    element: <LazyComponent component={Layout} />,
    children: [
      {
        path:'/date',
        element: <LazyComponent component={Calendar} />,
      },
      {
        path: '/music',
        element: <LazyComponent component={MusicPlayer} />,
      },
      {
        index: true,
        element: (
          <Navigate
            to="/articles"
            replace
          />
        ),
      },
      {
        path: 'dst',
        children: [
          {
            path: 'server',
            element: <LazyComponent component={DstServer} />,
          },
        ],
      },
      {
        path: 'blog',
        element: <LazyComponent component={Blog} />,
        children: [
          {
            path: ':mdName',
            element: <LazyComponent component={BlogMd} />,
          },
        ],
      },
      {
        path: 'articles',
        element: <LazyComponent component={Articles} />,
        children: [
          {
            path: ':articleName',
            element: <LazyComponent component={ArticleContent} />,
          },
        ],
      },
      {
        path: 'about',
        element: <LazyComponent component={About} />,
      },
      {
        path: 'player',
        element: <LazyComponent component={About} />,
      },
      {
        path: 'study',
        element: <LazyComponent component={Study} />,
      },
      {
        path: 'qqmusic',
        element: <LazyComponent component={QQMusic} />,
      },
      {
        path: 'userinfo',
        element: <LazyComponent component={UserInfo} />,
        children: [
          {
            path: '/userinfo/songlist/:listId',
            element: <LazyComponent component={Songlist} />,
          },
          {
            path: '/userinfo/info',
            element: <LazyComponent component={Info} />,
          },
        ],
      },
    ],
  },
  {
    path: '/management',
    element: <LazyComponent component={ManagementLayout} />,
    children: [
      {
        path: '/management/writeMd',
        title: '写日志',
        element: <LazyComponent component={WriteMd} />,
      },
    ].concat(managementMenu as any),
  },
  {
    path: '/resume',
    element: <LazyComponent component={Resume} />,
  },
  {
    path: '/components',
    element: <LazyComponent component={Components} />,
  },
  {
    path: '/login',
    element: <LazyComponent component={Login} />,
  },
]

export default routes