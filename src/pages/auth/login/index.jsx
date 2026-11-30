import { Button, Flex, Result, Spin } from 'antd';
import { useCallback, useEffect, useRef, useState } from 'react';
import { requestLoginUrl } from '../../../common/AuthService';
import { consumeReturnTo, getOrgid, hasSession } from '../../../lib/session';
import { getOrgidFromUrl, isEmbedded, redirectToRemote } from '../../../lib/haravanApp';

const Login = () => {
  const [state, setState] = useState({ status: 'loading', authorizeUrl: '', error: '' });
  const mountedRef = useRef(true);

  const startLogin = useCallback(() => {
    const code = new URLSearchParams(window.location.search).get('code');
    if (code) {
      const apiBase = (import.meta.env.VITE_APP_API_URL || '').replace(/\/?$/, '/');
      const redirectUri = `${window.location.origin}${window.location.pathname}`;
      window.location.replace(`${apiBase}api/oauth/install/grandservice?code=${encodeURIComponent(code)}&redirect_uri=${encodeURIComponent(redirectUri)}`);
      return;
    }

    const forceOauth = new URLSearchParams(window.location.search).get('force') === 'oauth';
    if ((isEmbedded() || hasSession()) && !forceOauth) {
      window.location.replace(consumeReturnTo() || '/');
      return;
    }

    setState({ status: 'loading', authorizeUrl: '', error: '' });
    const urlOrgid = new URLSearchParams(window.location.search).get('orgid');
    requestLoginUrl(urlOrgid || getOrgid() || getOrgidFromUrl())
      .then((response) => {
        if (!mountedRef.current) return;
        const authorizeUrl = response.status === 200 && typeof response.data === 'string' ? response.data.trim() : '';
        if (!authorizeUrl) {
          setState({ status: 'error', authorizeUrl: '', error: 'Không nhận được đường dẫn đăng nhập từ máy chủ.' });
          return;
        }
        if (isEmbedded()) {
          redirectToRemote(authorizeUrl);
          setState({ status: 'redirecting', authorizeUrl, error: '' });
          return;
        }
        window.location.replace(authorizeUrl);
      })
      .catch((error) => {
        if (!mountedRef.current) return;
        console.error('Error requesting the Haravan login URL:', error);
        setState({ status: 'error', authorizeUrl: '', error: 'Không thể kết nối tới trang xác thực Haravan. Vui lòng thử lại.' });
      });
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    startLogin();
    return () => {
      mountedRef.current = false;
    };
  }, [startLogin]);

  if (state.status === 'redirecting') {
    return (
      <Flex justify="center" align="center" style={{ minHeight: '100vh', padding: 24 }}>
        <Result
          status="info"
          title="Đang chuyển tới trang cấp quyền Haravan"
          subTitle="Nếu trình duyệt chặn chuyển trang tự động trong khung quản trị, hãy bấm nút bên dưới để mở trang đăng nhập."
          extra={
            <Button type="primary" href={state.authorizeUrl} target="_top" rel="noopener noreferrer">
              Mở trang đăng nhập Haravan
            </Button>
          }
        />
      </Flex>
    );
  }

  if (state.status === 'error') {
    return (
      <Flex justify="center" align="center" style={{ minHeight: '100vh', padding: 24 }}>
        <Result
          status="error"
          title="Không thể đăng nhập"
          subTitle={state.error}
          extra={
            <Button type="primary" onClick={startLogin}>
              Thử lại
            </Button>
          }
        />
      </Flex>
    );
  }

  return <Spin size="large" fullscreen />;
};

export default Login;
