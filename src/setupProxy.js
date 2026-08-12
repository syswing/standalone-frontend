const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  app.use(
    '/api',
    createProxyMiddleware({
      // target: 'http://124.223.85.93:3000',
      target: 'http://localhost:3000',
      // target: 'https://syswing.icu/api',
      changeOrigin: true,
			pathRewrite:{
				'^/api/':'/'
			}
    })
  );
  // m3u8 播放列表里的分片 URL 是 /remote/...（不带 /api 前缀），需单独代理到后端
  app.use(
    '/remote',
    createProxyMiddleware({
      target: 'http://localhost:3000',
      changeOrigin: true,
    })
  );
};
