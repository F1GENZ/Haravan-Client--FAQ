import { useMemo } from 'react';
import { Alert, Card, Col, Empty, Flex, Row, Spin, Statistic, Table, Tag, Typography } from 'antd';
import { toResultError } from '../../common/apiResult';
import { useAiAnswerStats } from '../../common/AiServices';
import { formatDay, OUTCOME_LABELS, pivotAnswerStats, sumPeriod } from '../../lib/aiStats';
import { hasCredentials } from '../../lib/session';
import PageHeader from '../../components/page-header';
import LoginRequired from '../../components/login-required';

const { Text } = Typography;

const percent = (value) => (value === null ? '—' : `${Math.round(value * 100)}%`);
const latency = (value) => (value === null ? '—' : value >= 1000 ? `${(value / 1000).toFixed(1)} giây` : `${value} ms`);

const metricCard = (title, value, suffix, color) => (
  <Card styles={{ body: { padding: 18 } }}>
    <Statistic title={title} value={value} suffix={suffix} valueStyle={color ? { color } : undefined} />
  </Card>
);

const AiStatsPage = () => {
  const { data, isLoading, error } = useAiAnswerStats();
  const days = useMemo(() => pivotAnswerStats(data ?? []), [data]);
  const totals = useMemo(() => sumPeriod(days), [days]);

  if (!hasCredentials()) return <LoginRequired />;

  const columns = [
    {
      title: 'Ngày',
      dataIndex: 'day',
      key: 'day',
      render: (value) => formatDay(value),
    },
    {
      title: 'AI trả lời',
      dataIndex: 'aiAnswered',
      key: 'aiAnswered',
      render: (value, row) => (
        <span>
          {value}
          <Text type='secondary' style={{ fontSize: 12 }}>{` (${row.ok} mới + ${row.cacheHit} cache)`}</Text>
        </span>
      ),
    },
    {
      title: 'Chuyển shop',
      dataIndex: 'fallback',
      key: 'fallback',
      render: (value, row) => {
        if (!value) return <span>0</span>;
        const parts = [];
        if (row.answerNull) parts.push(`${row.answerNull} không trả lời được`);
        if (row.quotaExhausted) parts.push(`${row.quotaExhausted} hết hạn mức`);
        if (row.systemError) parts.push(`${row.systemError} lỗi`);
        if (row.rateLimited) parts.push(`${row.rateLimited} giới hạn`);
        if (row.expired) parts.push(`${row.expired} hết hạn dùng thử`);
        return (
          <span>
            {value}
            {parts.length > 0 && (
              <Text type='secondary' style={{ fontSize: 12 }}>{` (${parts.join(', ')})`}</Text>
            )}
          </span>
        );
      },
    },
    {
      title: 'Tỉ lệ trả lời trực tiếp',
      dataIndex: 'answerRate',
      key: 'answerRate',
      render: percent,
    },
    {
      title: 'Thời gian trung bình',
      dataIndex: 'avgMs',
      key: 'avgMs',
      render: latency,
    },
    {
      title: 'Chặn/không thuộc shop',
      key: 'noise',
      render: (_, row) => {
        const parts = [];
        if (row.honeypot) parts.push(`${row.honeypot} bot`);
        if (row.unavailableInstall) parts.push(`${row.unavailableInstall} chưa cài/đã gỡ`);
        if (row.unknown) parts.push(`${row.unknown} chưa phân loại`);
        return parts.length ? parts.join(', ') : '—';
      },
    },
  ];

  const outcomeRows = Object.entries(
    (data ?? []).reduce((acc, row) => {
      const key = row.outcome;
      if (!acc[key]) acc[key] = { outcome: key, count: 0, neurons: 0 };
      acc[key].count += Number(row.count) || 0;
      acc[key].neurons += Number(row.neurons) || 0;
      return acc;
    }, {})
  ).map(([, value]) => value).sort((a, b) => b.count - a.count);

  return (
    <div>
      <PageHeader
        title='Hiệu quả AI trả lời'
        subtitle='Thống kê 14 ngày gần nhất của câu trả lời tự động trước khi câu hỏi chuyển vào hàng chờ của shop.'
        crumbs={['Hiệu quả AI trả lời']}
      />

      {isLoading ? (
        <Flex justify='center' style={{ padding: 48 }}>
          <Spin />
        </Flex>
      ) : error ? (
        <Alert
          type='error'
          showIcon
          message='Không tải được thống kê AI.'
          description={toResultError(error).errorMessage}
        />
      ) : days.length === 0 ? (
        <Card>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description='Chưa có lượt hỏi AI nào trong 14 ngày gần nhất. Khi khách dùng ô hỏi trên website, thống kê sẽ xuất hiện tại đây.'
          />
        </Card>
      ) : (
        <Flex vertical gap={16}>
          <Row gutter={[12, 12]}>
            <Col xs={24} sm={12} xl={6}>{metricCard('Lượt khách hỏi', totals.shopperTotal)}</Col>
            <Col xs={24} sm={12} xl={6}>{metricCard('AI trả lời trực tiếp', totals.aiAnswered, null, '#0958d9')}</Col>
            <Col xs={24} sm={12} xl={6}>{metricCard('Chuyển shop xử lý', totals.fallback, null, '#d4380d')}</Col>
            <Col xs={24} sm={12} xl={6}>{metricCard('Tỉ lệ trả lời trực tiếp', percent(totals.answerRate))}</Col>
          </Row>

          {totals.answerRate !== null && totals.answerRate < 0.5 ? (
            <Alert
              type='warning'
              showIcon
              message='AI đang chuyển nhiều câu hỏi cho shop.'
              description='Bổ sung FAQ cho các câu hỏi thường gặp để tăng tỉ lệ trả lời trực tiếp; AI chỉ trả lời từ nội dung shop và FAQ đã có, không tự bịa thông tin.'
            />
          ) : null}

          <Card title='Theo ngày' styles={{ body: { padding: 20 } }}>
            <Table
              rowKey='day'
              columns={columns}
              dataSource={days}
              pagination={false}
              scroll={{ x: 980 }}
              size='middle'
            />
          </Card>

          <Card title='Theo kết quả xử lý' styles={{ body: { padding: 20 } }}>
            <Flex gap={8} wrap='wrap'>
              {outcomeRows.map((row) => (
                <Tag
                  key={row.outcome}
                  color={
                    row.outcome === 'ok' || row.outcome === 'cache_hit'
                      ? 'blue'
                      : row.outcome === 'answer-null' || row.outcome === 'empty-corpus'
                        ? 'orange'
                        : 'default'
                  }
                >
                  {OUTCOME_LABELS[row.outcome] ?? row.outcome}: {row.count}
                </Tag>
              ))}
            </Flex>
            <Text type='secondary' style={{ display: 'block', marginTop: 12, fontSize: 12 }}>
              “Chuyển shop xử lý” là lượt AI chưa đủ căn cứ để trả lời trực tiếp và biểu mẫu tự động gửi câu hỏi vào hàng chờ của shop. Bot, shop chưa cài hoặc đã gỡ app không tính vào tỉ lệ trả lời.
            </Text>
          </Card>
        </Flex>
      )}
    </div>
  );
};

export default AiStatsPage;
