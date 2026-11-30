import { Card, Flex, Typography } from 'antd';
import {
  AppstoreOutlined,
  BarChartOutlined,
  CheckCircleFilled,
  CloudUploadOutlined,
  EditOutlined,
  FileExcelOutlined,
  OrderedListOutlined,
  QuestionCircleOutlined,
  RobotOutlined,
  RocketOutlined,
  SearchOutlined,
  StarOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/page-header';

const { Paragraph, Text } = Typography;

const FEATURES = [
  {
    icon: <RobotOutlined style={{ color: '#0958d9', fontSize: 18 }} />,
    title: 'AI trả lời tự động',
    text: 'Khách đặt câu hỏi ngay trên trang sản phẩm; AI đọc nội dung sản phẩm, danh mục hoặc trang và trả lời tức thì bằng dữ liệu thật của shop, không bịa thông tin khi không có căn cứ.',
  },
  {
    icon: <QuestionCircleOutlined style={{ color: '#d4380d', fontSize: 18 }} />,
    title: 'Khách hỏi, shop trả lời',
    text: 'Câu hỏi AI không trả lời được chuyển cho shop; chủ shop trả lời một lần và câu trả lời tự động thành FAQ hiển thị vĩnh viễn cho mọi khách sau.',
  },
  {
    icon: <BarChartOutlined style={{ color: '#389e0d', fontSize: 18 }} />,
    title: 'Đo hiệu quả AI',
    text: 'Trang Hiệu quả AI cho biết bao nhiêu câu hỏi được trả lời tự động, bao nhiêu chuyển cho shop và lý do — quyết định dựa trên số liệu thật.',
  },
  {
    icon: <AppstoreOutlined style={{ color: '#1677ff', fontSize: 18 }} />,
    title: 'Bốn phạm vi câu hỏi',
    text: 'Mỗi shop, sản phẩm, danh mục và trang nội dung có bộ câu hỏi riêng; snippet tự chọn đúng bộ theo template đang hiển thị.',
  },
  {
    icon: <EditOutlined style={{ color: '#13c2c2', fontSize: 18 }} />,
    title: 'Trình soạn thảo đầy đủ',
    text: 'Soạn câu trả lời với định dạng chữ, liên kết, danh sách và bảng; phân loại câu hỏi theo chủ đề có gợi ý sẵn.',
  },
  {
    icon: <StarOutlined style={{ color: '#faad14', fontSize: 18 }} />,
    title: 'Schema Markup cho dữ liệu có cấu trúc',
    text: 'Mọi câu hỏi hiển thị đều tự động đi vào JSON-LD FAQPage để công cụ tìm kiếm và trợ lý AI đọc cặp hỏi đáp dưới dạng dữ liệu có cấu trúc; ứng dụng không đảm bảo hiển thị đặc biệt nào trên kết quả tìm kiếm.',
  },
  {
    icon: <OrderedListOutlined style={{ color: '#722ed1', fontSize: 18 }} />,
    title: 'Sắp xếp bằng kéo thả',
    text: 'Đổi thứ tự hiển thị bằng kéo thả; website hiển thị đúng thứ tự đã lưu, kể cả sau khi xóa bớt câu hỏi.',
  },
  {
    icon: <FileExcelOutlined style={{ color: '#52c41a', fontSize: 18 }} />,
    title: 'Nhân bản, xuất và nhập CSV',
    text: 'Nhân bản một câu hỏi trong một cú bấm, xuất toàn bộ ra CSV rồi nhập sang sản phẩm hoặc danh mục khác.',
  },
  {
    icon: <CloudUploadOutlined style={{ color: '#eb2f96', fontSize: 18 }} />,
    title: 'Cài lên website một chạm',
    text: 'Ứng dụng tự ghi snippet vào theme đang xuất bản; danh sách FAQ hiển thị dạng mở rộng/thu gọn nhẹ nhàng bằng HTML thuần, kèm khung hỏi đáp trực tiếp cho khách.',
  },
  {
    icon: <SearchOutlined style={{ color: '#2f54eb', fontSize: 18 }} />,
    title: 'Tìm nhanh sản phẩm, danh mục, trang',
    text: 'Gõ vài ký tự để tìm và mở ngay trang quản lý câu hỏi của sản phẩm, danh mục hoặc trang cần sửa.',
  },
];

const BENEFITS = [
  'Khách được trả lời tức thì 24/7 kể cả ngoài giờ làm việc.',
  'Giảm câu hỏi lặp lại gửi tới đội chăm sóc khách hàng.',
  'Khách hàng tự tìm được câu trả lời ngay trên trang sản phẩm.',
  'Câu hỏi và câu trả lời có dữ liệu có cấu trúc để công cụ tìm kiếm và trợ lý AI đọc đúng nội dung.',
  'Quản lý tập trung mọi FAQ của cửa hàng ở một nơi.',
];

const Introduction = () => (
  <>
    <PageHeader
      title='Giới thiệu F1GENZ FAQ'
      subtitle='Câu hỏi thường gặp có AI trả lời tự động cho cửa hàng Haravan.'
      crumbs={['Giới thiệu']}
    />

    <Flex vertical gap={16}>
      <Card>
        <Flex align='center' gap={8} style={{ marginBottom: 8 }}>
          <RocketOutlined style={{ color: '#1677ff', fontSize: 16 }} />
          <Text strong>Tổng quan</Text>
        </Flex>
        <Paragraph style={{ margin: 0 }}>
          <Text strong>F1GENZ FAQ</Text> giúp chủ cửa hàng Haravan soạn, sắp xếp và hiển thị câu hỏi thường gặp
          cho toàn shop hoặc cho từng sản phẩm, danh mục, trang nội dung. Dữ liệu lưu trong metafield của chính
          cửa hàng, nên website đọc trực tiếp mà không phụ thuộc máy chủ bên ngoài.
        </Paragraph>
      </Card>

      <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
        {FEATURES.map((feature) => (
          <Card key={feature.title} size='small' styles={{ body: { padding: 16 } }}>
            <Flex gap={12} align='flex-start'>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: '#f6f8fa',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {feature.icon}
              </div>
              <div style={{ minWidth: 0 }}>
                <Text strong style={{ display: 'block', marginBottom: 4 }}>
                  {feature.title}
                </Text>
                <Text type='secondary' style={{ fontSize: 13, lineHeight: 1.6 }}>
                  {feature.text}
                </Text>
              </div>
            </Flex>
          </Card>
        ))}
      </div>

      <Card>
        <Text strong style={{ display: 'block', marginBottom: 12 }}>
          Lợi ích
        </Text>
        <Flex vertical gap={8}>
          {BENEFITS.map((benefit) => (
            <Flex key={benefit} gap={8} align='flex-start'>
              <CheckCircleFilled style={{ color: '#52c41a', marginTop: 4 }} />
              <Text>{benefit}</Text>
            </Flex>
          ))}
        </Flex>
        <Paragraph type='secondary' style={{ margin: '16px 0 0' }}>
          Bắt đầu với <Link to='/guide'>Hướng dẫn</Link> hoặc gửi câu hỏi cho đội F1GENZ ở mục{' '}
          <Link to='/contact'>Liên hệ</Link>.
        </Paragraph>
      </Card>
    </Flex>
  </>
);

export default Introduction;
