import { Breadcrumb, Flex, Typography } from 'antd';
import { HomeOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';

const { Title, Text } = Typography;

const PageHeader = ({ title, subtitle, crumbs = [], extra }) => (
  <div style={{ marginBottom: 20 }}>
    <Breadcrumb
      style={{ marginBottom: 10 }}
      items={[
        { title: <Link to='/' aria-label='Câu hỏi của shop'><HomeOutlined /></Link> },
        ...crumbs.map((crumb) => ({ title: crumb })),
      ]}
    />
    <Flex align='flex-start' justify='space-between' gap={16} wrap='wrap'>
      <div style={{ minWidth: 0, flex: '1 1 320px' }}>
        <Title level={1} style={{ margin: 0, fontSize: 24, lineHeight: 1.3, fontWeight: 700, letterSpacing: '-0.015em' }}>
          {title}
        </Title>
        {subtitle ? (
          <Text type='secondary' className='f1g-prose' style={{ display: 'block', marginTop: 4, fontSize: 14, lineHeight: 1.55 }}>
            {subtitle}
          </Text>
        ) : null}
      </div>
      {extra ? <div style={{ flex: '0 1 auto', maxWidth: '100%' }}>{extra}</div> : null}
    </Flex>
  </div>
);

export default PageHeader;
