import { useMemo } from 'react';
import { Alert, Card, Col, Empty, Flex, Grid, Row, Spin, Statistic, Table, Tag, Typography } from 'antd';
import { toResultError } from '../../common/apiResult';
import { useAiAnswerStats } from '../../common/AiServices';
import { formatDay, OUTCOME_LABELS, pivotAnswerStats, sumPeriod } from '../../lib/aiStats';
import { hasCredentials } from '../../lib/session';
import PageHeader from '../../components/page-header';
import LoginRequired from '../../components/login-required';

const { Text } = Typography;

const percent = (value) => (value === null ? '—' : `${Math.round(value * 100)}%`);
const latency = (value) => (value === null ? '—' : value >= 1000 ? `${(value / 1000).toFixed(1)} giây` : `${value} ms`);

const secondaryMetricCard = (title, value) => (
  <Card style={{ height: '100%' }} styles={{ body: { padding: 16, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' } }}>
    <Statistic
      title={title}
      value={value}
      className='f1g-tabular-nums'
      valueStyle={{ fontSize: 20, fontWeight: 600, color: '#0f172a' }}
    />
  </Card>
);

const fallbackSummary = (row) => {
  if (!row.fallback) return '0';
  const parts = [];
  if (row.answerNull) parts.push(`${row.answerNull} không trả lời được`);
  if (row.quotaExhausted) parts.push(`${row.quotaExhausted} hết hạn mức`);
  if (row.systemError) parts.push(`${row.systemError} lỗi`);
  if (row.rateLimited) parts.push(`${row.rateLimited} giới hạn`);
  if (row.expired) parts.push(`${row.expired} hết hạn dùng thử`);
  return parts.length > 0 ? `${row.fallback} (${parts.join(', ')})` : String(row.fallback);
};

const noiseSummary = (row) => {
  const parts = [];
  if (row.honeypot) parts.push(`${row.honeypot} bot`);
  if (row.unavailableInstall) parts.push(`${row.unavailableInstall} chưa cài/đã gỡ`);
  if (row.unknown) parts.push(`${row.unknown} chưa phân loại`);
  return parts.length ? parts.join(', ') : '—';
};

const AiStatsPage = () => {
  const { data, isLoading, error } = useAiAnswerStats();
  const screens = Grid.useBreakpoint();
  const isNarrow = screens.md === false;
  const days = useMemo(() => pivotAnswerStats(data ?? []), [data]);
  const totals = useMemo(() => sumPeriod(days), [days]);

  if (!hasCredentials()) return <LoginRequired />;

  const columns = [
    {
      title: 'Ngày',
      dataIndex: 'day',
      key: 'day',
      className: 'f1g-tabular-nums',
      render: (value) => formatDay(value),
    },
    {
      title: 'AI trả lời',
      dataIndex: 'aiAnswered',
      key: 'aiAnswered',
      align: 'right',
      className: 'f1g-tabular-nums',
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
      align: 'right',
      className: 'f1g-tabular-nums',
      render: (_, row) => fallbackSummary(row),
    },
    {
      title: 'Tỉ lệ trả lời trực tiếp',
      dataIndex: 'answerRate',
      key: 'answerRate',
      align: 'right',
      className: 'f1g-tabular-nums',
      render: percent,
    },
    {
      title: 'Thời gian trung bình',
      dataIndex: 'avgMs',
      key: 'avgMs',
      align: 'right',
      className: 'f1g-tabular-nums',
      render: latency,
    },
    {
      title: 'Chặn/không thuộc shop',
      key: 'noise',
      render: (_, row) => noiseSummary(row),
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
          <Row gutter={[12, 12]} align='stretch'>
            <Col xs={24} md={10} xl={9}>
              <Card style={{ height: '100%' }} styles={{ body: { padding: 20 } }}>
                <Statistic
                  title='Tỉ lệ trả lời trực tiếp'
                  value={percent(totals.answerRate)}
                  className='f1g-tabular-nums'
                  valueStyle={{ fontSize: 32, fontWeight: 700, lineHeight: 1.2, color: '#0f172a' }}
                />
                <Text type='secondary' style={{ display: 'block', marginTop: 6, fontSize: 13 }}>
                  {totals.aiAnswered}/{totals.shopperTotal} lượt khách hỏi trong 14 ngày
                </Text>
              </Card>
            </Col>
            <Col xs={24} md={14} xl={15}>
              <Row gutter={[12, 12]} align='stretch' style={{ height: '100%' }}>
                <Col xs={24} sm={8}>{secondaryMetricCard('Lượt khách hỏi', totals.shopperTotal)}</Col>
                <Col xs={24} sm={8}>{secondaryMetricCard('AI trả lời trực tiếp', totals.aiAnswered)}</Col>
                <Col xs={24} sm={8}>{secondaryMetricCard('Chuyển shop xử lý', totals.fallback)}</Col>
              </Row>
            </Col>
          </Row>

          {totals.answerRate !== null && totals.answerRate < 0.5 ? (
            <Alert
              type='warning'
              showIcon
              message='AI đang chuyển nhiều câu hỏi cho shop.'
              description='Bổ sung FAQ cho các câu hỏi thường gặp để tăng tỉ lệ trả lời trực tiếp; AI chỉ trả lời từ nội dung shop và FAQ đã có, không tự bịa thông tin.'
            />
          ) : null}

          <Card title='Theo ngày' styles={{ body: { padding: isNarrow ? 16 : 20 } }}>
            {isNarrow ? (
              <Flex vertical gap={12}>
                {days.map((row) => (
                  <div
                    key={row.day}
                    style={{
                      borderBottom: '1px solid #eef2f6',
                      paddingBottom: 12,
                      display: 'grid',
                      gap: 4,
                    }}
                  >
                    <Flex justify='space-between' align='center' gap={8}>
                      <Text strong className='f1g-tabular-nums'>{formatDay(row.day)}</Text>
                      <Text strong className='f1g-tabular-nums'>{percent(row.answerRate)}</Text>
                    </Flex>
                    <Flex justify='space-between' gap={8}>
                      <Text type='secondary' style={{ fontSize: 13 }}>AI trả lời</Text>
                      <Text className='f1g-tabular-nums' style={{ fontSize: 13 }}>
                        {row.aiAnswered} ({row.ok} mới + {row.cacheHit} cache)
                      </Text>
                    </Flex>
                    <Flex justify='space-between' gap={8}>
                      <Text type='secondary' style={{ fontSize: 13 }}>Chuyển shop</Text>
                      <Text className='f1g-tabular-nums' style={{ fontSize: 13 }}>{fallbackSummary(row)}</Text>
                    </Flex>
                    <Flex justify='space-between' gap={8}>
                      <Text type='secondary' style={{ fontSize: 13 }}>Thời gian TB</Text>
                      <Text className='f1g-tabular-nums' style={{ fontSize: 13 }}>{latency(row.avgMs)}</Text>
                    </Flex>
                  </div>
                ))}
              </Flex>
            ) : (
              <Table
                rowKey='day'
                columns={columns}
                dataSource={days}
                pagination={false}
                bordered={false}
                scroll={{ x: 'max-content' }}
                size='middle'
              />
            )}
          </Card>

          <Card title='Theo kết quả xử lý' styles={{ body: { padding: 20 } }}>
            <Flex gap={8} wrap='wrap'>
              {outcomeRows.map((row) => (
                <Tag
                  key={row.outcome}
                  className='f1g-tabular-nums'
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
            <Text type='secondary' className='f1g-prose' style={{ display: 'block', marginTop: 12, fontSize: 13 }}>
              “Chuyển shop xử lý” là lượt AI chưa đủ căn cứ để trả lời trực tiếp và biểu mẫu tự động gửi câu hỏi vào hàng chờ của shop. Bot, shop chưa cài hoặc đã gỡ app không tính vào tỉ lệ trả lời.
            </Text>
          </Card>
        </Flex>
      )}
    </div>
  );
};

export default AiStatsPage;
