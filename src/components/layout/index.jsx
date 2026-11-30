import { Suspense, useEffect, useState } from 'react';
import { Alert, Badge, Button, Flex, Layout, Menu, Spin, Tag, Typography } from 'antd';
import {
  AppstoreOutlined,
  BarChartOutlined,
  BookOutlined,
  CalendarOutlined,
  CloseOutlined,
  CustomerServiceOutlined,
  FileTextOutlined,
  GlobalOutlined,
  InboxOutlined,
  InfoCircleOutlined,
  MenuOutlined,
  QuestionCircleOutlined,
  ShopOutlined,
  ShoppingOutlined,
} from '@ant-design/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQuestionCount } from '../../common/QuestionServices';
import { useTrialInfo } from '../../common/TrialService';
import { getOrgid, hasCredentials } from '../../lib/session';
import { TRIAL_EXPIRED_MESSAGE } from '../../lib/messages';

const { Sider, Content } = Layout;
const { Text } = Typography;

const SIDER_WIDTH = 260;
const MOBILE_BP = 768;
const MOBILE_BAR_HEIGHT = 48;
const SIDEBAR_BG = '#ffffff';
const SIDEBAR_BORDER = '#e2e8f0';
const CONTENT_MAX_WIDTH = 1440;
const BRAND_BG = '#eff6ff';
const BRAND_COLOR = '#0958d9';

// Lives in the menu label so every layout render shares one react-query cache entry.
const QuestionBadge = () => {
  const { data: pending } = useQuestionCount();
  if (!pending) return null;
  return <Badge count={pending} size='small' overflowCount={99} />;
};

const MENU_ITEMS = [
  { key: '/', icon: <QuestionCircleOutlined />, label: 'Câu hỏi của shop' },
  { key: '/products', icon: <ShoppingOutlined />, label: 'Sản phẩm' },
  { key: '/collections', icon: <AppstoreOutlined />, label: 'Danh mục' },
  { key: '/pages', icon: <FileTextOutlined />, label: 'Trang' },
  {
    key: '/questions',
    icon: <InboxOutlined />,
    label: (
      <Flex align='center' justify='space-between' gap={8}>
        <span>Câu hỏi của khách</span>
        <QuestionBadge />
      </Flex>
    ),
  },
  { key: '/ai-stats', icon: <BarChartOutlined />, label: 'Hiệu quả AI' },
  { key: '/storefront', icon: <GlobalOutlined />, label: 'Hiển thị trên website' },
  { key: '/guide', icon: <BookOutlined />, label: 'Hướng dẫn' },
  { key: '/introduction', icon: <InfoCircleOutlined />, label: 'Giới thiệu' },
  { key: '/contact', icon: <CustomerServiceOutlined />, label: 'Liên hệ' },
];

const formatBuildTime = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const time = new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(date);
  const day = new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(date);
  return `${time} ${day} GMT+7`;
};

const BUILD_TIME = formatBuildTime(import.meta.env.VITE_BUILD_TIME);

const planOf = (trial) => {
  if (!trial || trial.status === 'unknown' || trial.status === 'not_found') return null;
  if (trial.can_write === false) {
    return {
      label: 'Hết hạn dùng thử',
      status: 'Hết hạn dùng thử',
      statusColor: '#cf1322',
      tag: { color: '#cf1322', borderColor: '#ffa39e', background: '#fff1f0' },
    };
  }
  if (trial.is_unlimited || trial.status === 'active') {
    return {
      label: 'Đã kích hoạt',
      status: 'Hoạt động',
      statusColor: '#237804',
      tag: { color: '#237804', borderColor: '#b7eb8f', background: '#f6ffed' },
    };
  }
  return {
    label: 'Dùng thử',
    status: trial.days_remaining > 0 ? `Còn ${trial.days_remaining} ngày` : 'Dùng thử',
    statusColor: '#0958d9',
    tag: { color: '#0958d9', borderColor: '#91caff', background: '#eff6ff' },
  };
};

const selectedKeyFor = (pathname) => {
  if (pathname === '/') return '/';
  return (
    MENU_ITEMS.filter((item) => item.key !== '/').find(
      (item) => pathname === item.key || pathname.startsWith(`${item.key}/`)
    )?.key ?? ''
  );
};

const InfoRow = ({ icon, label, value, valueColor = '#0f172a' }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
    <Text style={{ fontSize: 12, color: '#475569' }}>
      {icon}
      {label}
    </Text>
    <Text className='f1g-tabular-nums' style={{ fontSize: 12, fontWeight: 600, color: valueColor }}>
      {value}
    </Text>
  </div>
);

const MainLayout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const sessionReady = hasCredentials();
  const { data: trial } = useTrialInfo();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(`(max-width: ${MOBILE_BP - 1}px)`).matches : false
  );

  useEffect(() => {
    const media = window.matchMedia(`(max-width: ${MOBILE_BP - 1}px)`);
    const onChange = (event) => {
      setIsMobile(event.matches);
      if (!event.matches) setMobileOpen(false);
    };
    setIsMobile(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const plan = sessionReady ? planOf(trial) : null;
  const shopDomain = trial?.shop_domain || null;
  const shopLabel = shopDomain || getOrgid() || 'Haravan shop';
  const installedAt = trial?.installed_at ? new Date(trial.installed_at).toLocaleDateString('vi-VN') : null;

  const goHome = () => navigate('/');

  return (
    <Layout className='f1g-admin-layout' style={{ minHeight: '100vh', background: '#f8fafc' }}>
      {isMobile && mobileOpen ? (
        <div
          aria-hidden='true'
          onClick={() => setMobileOpen(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 99, background: 'rgba(15, 23, 42, 0.36)' }}
        />
      ) : null}

      {isMobile ? (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            height: MOBILE_BAR_HEIGHT,
            zIndex: 98,
            background: SIDEBAR_BG,
            borderBottom: `1px solid ${SIDEBAR_BORDER}`,
            display: 'flex',
            alignItems: 'center',
            padding: '0 12px',
            gap: 8,
          }}
        >
          <Button
            type='text'
            icon={mobileOpen ? <CloseOutlined /> : <MenuOutlined />}
            onClick={() => setMobileOpen((value) => !value)}
            aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={mobileOpen}
            style={{ color: '#0f172a', minWidth: 32, minHeight: 32 }}
          />
          <QuestionCircleOutlined style={{ fontSize: 16, color: BRAND_COLOR }} />
          <Text strong style={{ fontSize: 14, color: '#0f172a' }}>
            F1GENZ FAQ
          </Text>
        </div>
      ) : null}

      <Sider
        width={SIDER_WIDTH}
        theme='light'
        className='f1g-admin-sider'
        aria-hidden={isMobile && !mobileOpen}
        inert={isMobile && !mobileOpen ? '' : undefined}
        style={{
          position: 'fixed',
          left: 0,
          top: isMobile ? MOBILE_BAR_HEIGHT : 0,
          bottom: 0,
          zIndex: 100,
          background: SIDEBAR_BG,
          borderRight: `1px solid ${SIDEBAR_BORDER}`,
          transform: isMobile && !mobileOpen ? 'translateX(-100%)' : 'translateX(0)',
          visibility: isMobile && !mobileOpen ? 'hidden' : 'visible',
          transition: 'transform var(--duration-ui) var(--ease-drawer), visibility var(--duration-ui) linear',
          boxShadow: isMobile && mobileOpen ? '4px 0 16px rgba(15, 23, 42, 0.12)' : 'none',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          {!isMobile ? (
            <div
              role='button'
              tabIndex={0}
              aria-label='Trang chủ F1GENZ FAQ'
              onClick={goHome}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  goHome();
                }
              }}
              style={{
                padding: '16px',
                borderBottom: `1px solid ${SIDEBAR_BORDER}`,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: BRAND_BG,
                  border: '1px solid #bfdbfe',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <QuestionCircleOutlined style={{ fontSize: 16, color: BRAND_COLOR }} />
              </div>
              <div>
                <Text strong style={{ fontSize: 15, color: '#0f172a', display: 'block', lineHeight: 1.2 }}>
                  F1GENZ FAQ
                </Text>
                <Text style={{ fontSize: 12, color: '#475569' }}>Câu hỏi thường gặp</Text>
              </div>
            </div>
          ) : null}

          <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
            <Menu
              theme='light'
              className='f1g-admin-menu'
              mode='inline'
              selectedKeys={selectedKeyFor(location.pathname) ? [selectedKeyFor(location.pathname)] : []}
              items={MENU_ITEMS}
              onClick={({ key }) => {
                setMobileOpen(false);
                navigate(key);
              }}
              style={{ borderRight: 0, marginTop: 8, background: SIDEBAR_BG }}
            />
          </div>

          <div style={{ padding: 12, borderTop: `1px solid ${SIDEBAR_BORDER}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: BRAND_BG,
                  border: '1px solid #bfdbfe',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <ShopOutlined style={{ color: BRAND_COLOR, fontSize: 14 }} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                {shopDomain ? (
                  <a
                    href={`https://${shopDomain}`}
                    target='_blank'
                    rel='noopener noreferrer'
                    title={shopDomain}
                    style={{
                      display: 'block',
                      fontSize: 13,
                      fontWeight: 600,
                      lineHeight: 1.35,
                      color: '#0f172a',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {shopDomain}
                  </a>
                ) : (
                  <Text style={{ display: 'block', fontSize: 13, fontWeight: 600, lineHeight: 1.35, color: '#0f172a' }}>
                    {shopLabel}
                  </Text>
                )}
                {plan ? (
                  <Tag
                    style={{
                      fontSize: 12,
                      lineHeight: '20px',
                      padding: '0 8px',
                      margin: '4px 0 0',
                      borderRadius: 6,
                      fontWeight: 600,
                      ...plan.tag,
                    }}
                  >
                    {plan.label}
                  </Tag>
                ) : null}
              </div>
            </div>

            {plan ? (
              <div
                style={{
                  background: '#f8fafc',
                  border: `1px solid ${SIDEBAR_BORDER}`,
                  borderRadius: 8,
                  padding: '8px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                }}
              >
                <InfoRow label='Trạng thái' value={plan.status} valueColor={plan.statusColor} />
                {installedAt ? (
                  <InfoRow icon={<CalendarOutlined style={{ marginRight: 4 }} />} label='Cài đặt' value={installedAt} />
                ) : null}
              </div>
            ) : null}

            <div style={{ marginTop: 10, paddingTop: 8, borderTop: `1px dashed ${SIDEBAR_BORDER}` }}>
              <Text
                title={BUILD_TIME ? `Build lúc ${BUILD_TIME}` : undefined}
                style={{ display: 'block', fontSize: 12, lineHeight: 1.5, color: '#475569' }}
              >
                {`©${new Date().getFullYear()} F1GENZ`}
              </Text>
            </div>
          </div>
        </div>
      </Sider>

      <Layout
        style={{
          marginLeft: isMobile ? 0 : SIDER_WIDTH,
          paddingTop: isMobile ? MOBILE_BAR_HEIGHT : 0,
          background: '#f8fafc',
        }}
      >
        <Content style={{ padding: isMobile ? 14 : 24, minWidth: 0 }}>
          <div className='f1g-admin-content-shell' style={{ width: '100%', maxWidth: CONTENT_MAX_WIDTH, margin: '0 auto' }}>
            {sessionReady && trial?.can_write === false ? (
              <Alert type='warning' showIcon message={TRIAL_EXPIRED_MESSAGE} style={{ marginBottom: 16 }} />
            ) : null}
            <Suspense
              fallback={
                <Flex justify='center' align='center' style={{ minHeight: 320 }}>
                  <Spin />
                </Flex>
              }
            >
              {children}
            </Suspense>
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
