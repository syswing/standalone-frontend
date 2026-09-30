import React, { lazy, Suspense } from 'react'
import { Navigate } from 'react-router-dom'

// 懒加载组件
const QQMusic = lazy(() => import('../pages/QQMusic'))
const Songlist = lazy(() => import('../pages/QQMusic/Songlist'))
const UserInfo = lazy(() => import('../pages/QQMusic/userInfo'))
const Info = lazy(() => import('../pages/QQMusic/Info'))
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
const MusicManagement = lazy(() => import('pages/ManagementLayout/Music'))
const MusicPlayer = lazy(() => import('pages/Layout/MusicPlayer'))
const MovieList = lazy(() => import('pages/Layout/MovieList'))
const MoviePlay = lazy(() => import('pages/Layout/MoviePlay'))
const Calendar = lazy(() => import('components/Calendar'))
const Danmu = lazy(() => import('../pages/ManagementLayout/Danmu'))
const DanmuReport = lazy(() => import('../pages/ManagementLayout/DanmuReport'))
const DanmuManage = lazy(() => import('../pages/ManagementLayout/DanmuManage'))
const DanmuRoomManage = lazy(() => import('../pages/ManagementLayout/DanmuRoomManage'))

// 加载中组件 - 纯 CSS 实现，无 MUI 依赖
const LoadingFallback = () => (
  <div style={{
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 'var(--app-height, 100dvh)',
  }}>
    <div style={{
      width: 40,
      height: 40,
      border: '3px solid rgba(0,0,0,0.1)',
      borderTopColor: '#1976d2',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
    }} />
    <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
  </div>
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
    path: '/management/music',
    title: '音乐管理',
    element: <LazyComponent component={MusicManagement} />,
  },
  {
    path: '/management/calendar',
    title: '万年历',
    element: <LazyComponent component={Calendar} />,
  },
  {
    path: '/management/danmu',
    title: '直播间管理',
    element: <LazyComponent component={Danmu} />,
  },
  {
    path: '/management/danmu-report',
    title: '弹幕日报',
    element: <LazyComponent component={DanmuReport} />,
  },
  {
    path: '/management/danmu-manage',
    title: '弹幕管理',
    element: <LazyComponent component={DanmuManage} />,
  },
  {
    path: '/management/danmu-rooms',
    title: '房间管理',
    element: <LazyComponent component={DanmuRoomManage} />,
  },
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
        path: '/movie',
        element: <LazyComponent component={MovieList} />,
      },
      {
        path: '/movie/play',
        element: <LazyComponent component={MoviePlay} />,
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