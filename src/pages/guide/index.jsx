import { Alert, Card, Flex, Image, Steps, Tabs, Tag, Typography } from 'antd';
import {
  AppstoreOutlined,
  BarChartOutlined,
  BulbOutlined,
  CloudUploadOutlined,
  CodeOutlined,
  EditOutlined,
  FileExcelOutlined,
  InboxOutlined,
  OrderedListOutlined,
  PlusOutlined,
  RobotOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/page-header';

const { Paragraph, Text, Title } = Typography;

const Section = ({ icon, color, title, children }) => (
  <Card>
    <Flex align='center' gap={10} style={{ marginBottom: 14 }}>
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 32,
          height: 32,
          borderRadius: 8,
          background: `${color}1a`,
          color,
          fontSize: 16,
          flexShrink: 0,
        }}
      >
        {icon}
      </span>
      <Title level={2} style={{ margin: 0, fontSize: 17, lineHeight: 1.35, fontWeight: 600 }}>
        {title}
      </Title>
    </Flex>
    <Flex vertical gap={12} className='f1g-prose'>
      {children}
    </Flex>
  </Card>
);

const OrderedSteps = ({ items }) => (
  <ol style={{ margin: 0, paddingLeft: 20, listStyle: 'decimal', display: 'grid', gap: 6 }}>
    {items.map((item, index) => (
      <li key={index}>{item}</li>
    ))}
  </ol>
);

const GuideImage = ({ src, caption }) => (
  <figure style={{ margin: 0 }}>
    <Image
      src={src}
      alt={caption}
      style={{ borderRadius: 8, border: '1px solid #f0f0f0', maxWidth: 720, width: '100%' }}
      preview={{ mask: 'Xem lớn' }}
    />
    <figcaption style={{ marginTop: 6 }}>
      <Text type='secondary' style={{ fontSize: 12 }}>{caption}</Text>
    </figcaption>
  </figure>
);

const MANUAL_STEPS = [
  {
    image: '/guide/step1-themes.jpg',
    caption: 'Trang Quản lý giao diện trong trang quản trị Haravan',
    text: (
      <>
        Mở trang quản trị Haravan, vào <Text strong>Website → Giao diện</Text>.
      </>
    ),
  },
  {
    image: '/guide/step2-menu.jpg',
    caption: 'Menu ⋯ của theme với mục Chỉnh sửa code',
    text: (
      <>
        Trên theme muốn hiển thị FAQ, bấm nút <Text strong>⋯</Text> rồi chọn <Text strong>Chỉnh sửa code</Text>.
      </>
    ),
  },
  {
    image: '/guide/step3-editor.jpg',
    caption: 'Trình soạn code với danh sách file bên trái',
    text: (
      <>
        Trong ô <Text strong>Tìm file</Text>, gõ <Text code>product.liquid</Text> (hoặc{' '}
        <Text code>collection.liquid</Text>, <Text code>page.liquid</Text> tuỳ nơi muốn hiển thị) rồi mở file đó.
      </>
    ),
  },
  {
    image: '/guide/step4-template.jpg',
    caption: 'Dòng include f1genz-faq trong product.liquid sau khi dán',
    text: (
      <>
        Dán dòng include vào cuối file (hoặc vị trí bạn muốn FAQ xuất hiện) rồi bấm <Text strong>Lưu</Text> ở
        góc phải trên. Ảnh minh hoạ là kết quả sau khi dán.
      </>
    ),
  },
];

const InstallTab = () => (
  <Flex vertical gap={16}>
    <Section icon={<CloudUploadOutlined />} color='#13c2c2' title='Cách tự động (khuyên dùng — 1 phút)'>
      <Steps
        direction='vertical'
        size='small'
        items={[
          {
            title: 'Mở trang "Hiển thị trên website"',
            description: (
              <>
                Vào <Link to='/storefront'>Hiển thị trên website</Link> trong menu bên trái.
              </>
            ),
            status: 'finish',
          },
          {
            title: 'Chọn theme',
            description:
              'Chọn theme muốn hiển thị FAQ trong ô chọn đầu trang. Mặc định là theme đang xuất bản; có thể chọn theme sao chép để test trước.',
            status: 'finish',
          },
          {
            title: 'Bấm "Cài vào theme"',
            description: 'Ứng dụng ghi snippet f1genz-faq vào theme. Nếu đã cài, nút đổi thành Cập nhật hoặc Cài lại.',
            status: 'finish',
          },
          {
            title: 'Chèn vào template',
            description: (
              <>
                Trong thẻ <Text strong>Chèn tự động vào template</Text>, giữ nguyên các template đã chọn sẵn
                (sản phẩm, danh mục, trang) rồi bấm <Text strong>Chèn vào template đã chọn</Text>. Xong — FAQ
                xuất hiện trên website sau khoảng 1 phút.
              </>
            ),
            status: 'finish',
          },
        ]}
      />
      <Alert
        type='info'
        showIcon
        message='Ứng dụng tự sao lưu từng template trước khi chèn. Muốn thay đổi: dùng nút Gỡ để xoá phần FAQ, hoặc Khôi phục bản gốc để trả template về như cũ.'
      />
    </Section>

    <Section icon={<CodeOutlined />} color='#722ed1' title='Cách thủ công (khi không dùng chèn tự động)'>
      <Paragraph style={{ margin: 0 }}>
        Copy một trong hai dòng dưới đây, rồi làm theo các bước trong ảnh phía dưới để dán vào template cần
        hiển thị:
      </Paragraph>
      <ul style={{ margin: 0, paddingLeft: 20, listStyle: 'disc', display: 'grid', gap: 6 }}>
        <li>
          <Text code style={{ wordBreak: 'break-all' }}>{"{% assign faq_title = 'Câu hỏi thường gặp' %}{% include 'f1genz-faq' %}"}</Text>
          {' '}— tự chọn FAQ theo template (sản phẩm, danh mục, trang hoặc shop). Khuyên dùng.
        </li>
        <li>
          <Text code style={{ wordBreak: 'break-all' }}>{"{% assign faq_title = 'Câu hỏi thường gặp' %}{% assign faq_source = 'shop' %}{% include 'f1genz-faq' %}"}</Text>
          {' '}— luôn hiển thị FAQ của shop ở mọi nơi.
        </li>
      </ul>
      <Paragraph type='secondary' style={{ margin: 0 }}>
        Bỏ phần <Text code>assign faq_title</Text> nếu không muốn hiện tiêu đề phía trên danh sách. Nếu bạn dán
        tay mà chưa cài snippet, hãy vào <Link to='/storefront'>Hiển thị trên website</Link> bấm{' '}
        <Text strong>Cài vào theme</Text> trước — thiếu snippet trang sẽ báo lỗi.
      </Paragraph>
      {MANUAL_STEPS.map((step, index) => (
        <Flex key={index} vertical gap={8}>
          <Text strong>
            Bước {index + 1}: {step.text}
          </Text>
          <GuideImage src={step.image} caption={step.caption} />
        </Flex>
      ))}
      <Alert
        type='info'
        showIcon
        message='Danh sách FAQ hiển thị dạng mở rộng/thu gọn bằng HTML thuần; JSON-LD FAQPage tự động chứa mọi câu hỏi hiển thị và không hiển thị gì khi danh sách trống. Khung hỏi đáp cho khách có kèm script gọn nhẹ.'
      />
    </Section>
  </Flex>
);

const UsageTab = () => (
  <Flex vertical gap={16}>
    <Section icon={<AppstoreOutlined />} color='#1677ff' title='Bước 1: Chọn phạm vi quản lý'>
      <Paragraph style={{ margin: 0 }}>
        Menu bên trái có bốn phạm vi: <Text strong>Câu hỏi của shop</Text>, <Text strong>Sản phẩm</Text>,{' '}
        <Text strong>Danh mục</Text> và <Text strong>Trang</Text>. Mỗi phạm vi có bộ câu hỏi riêng.
      </Paragraph>
      <OrderedSteps
        items={[
          'Chọn phạm vi ở menu bên trái. Câu hỏi của shop hiển thị ngay.',
          'Với sản phẩm, danh mục hoặc trang: gõ ít nhất 2 ký tự vào ô tìm kiếm ở đầu trang.',
          'Chọn một kết quả gợi ý để mở danh sách câu hỏi của mục đó.',
          'Tên mục đang chỉnh sửa hiện trên đường dẫn phía trên tiêu đề và ở đầu danh sách.',
        ]}
      />
    </Section>

    <Section icon={<PlusOutlined />} color='#13c2c2' title='Bước 2: Thêm câu hỏi mới'>
      <Steps
        direction='vertical'
        size='small'
        items={[
          { title: 'Bấm "Thêm câu hỏi mới"', description: 'Nút nằm ở góc phải phía trên danh sách câu hỏi.', status: 'finish' },
          { title: 'Nhập câu hỏi', description: 'Đây là tiêu đề hiển thị trong danh sách FAQ trên website.', status: 'finish' },
          { title: 'Chọn phân loại', description: 'Chọn phân loại đã có trong gợi ý hoặc nhập phân loại mới.', status: 'finish' },
          { title: 'Soạn câu trả lời', description: 'Định dạng chữ, tạo liên kết, danh sách và bảng trong trình soạn thảo.', status: 'finish' },
          { title: 'Lưu', description: 'Câu hỏi mới được xếp vào cuối danh sách.', status: 'finish' },
        ]}
      />
    </Section>

    <Section icon={<EditOutlined />} color='#fa8c16' title='Bước 3: Chỉnh sửa, nhân bản và xóa'>
      <OrderedSteps
        items={[
          <>Bấm <Text strong>Chỉnh sửa</Text> để sửa câu hỏi, câu trả lời hoặc phân loại.</>,
          <>Bấm <Text strong>Nhân bản</Text> để tạo bản sao có hậu tố "(bản sao)", giữ nguyên câu trả lời và phân loại.</>,
          <>Bấm <Text strong>Xóa</Text> rồi xác nhận để xóa câu hỏi.</>,
        ]}
      />
      <Alert type='warning' showIcon message='Xóa câu hỏi không thể hoàn tác.' />
    </Section>

    <Section icon={<OrderedListOutlined />} color='#722ed1' title='Bước 4: Sắp xếp thứ tự hiển thị'>
      <Paragraph style={{ margin: 0 }}>
        Danh sách thường được nhóm theo phân loại. Chế độ sắp xếp hiển thị mọi câu hỏi thành một danh sách
        phẳng theo đúng thứ tự trên website.
      </Paragraph>
      <OrderedSteps
        items={[
          <>Bấm <Text strong>Sắp xếp</Text>.</>,
          'Giữ biểu tượng kéo ở đầu mỗi dòng và kéo câu hỏi đến vị trí mong muốn.',
          <>Bấm <Text strong>Lưu thứ tự</Text> để áp dụng, hoặc <Text strong>Hủy</Text> để bỏ thay đổi.</>,
        ]}
      />
    </Section>

    <Section icon={<FileExcelOutlined />} color='#52c41a' title='Xuất và nhập CSV'>
      <Paragraph style={{ margin: 0 }}>
        <Text strong>Xuất CSV</Text> tải mọi câu hỏi của mục đang chọn thành file UTF-8.{' '}
        <Text strong>Nhập CSV</Text> tạo câu hỏi hàng loạt từ file CSV.
      </Paragraph>
      <Paragraph style={{ margin: 0 }}>
        Dòng đầu tiên là tiêu đề theo đúng thứ tự: <Tag>question</Tag>
        <Tag>answer</Tag>
        <Tag>categories</Tag>
        <Tag>position</Tag>
      </Paragraph>
      <ul style={{ margin: 0, paddingLeft: 20, listStyle: 'disc', display: 'grid', gap: 4 }}>
        <li><Text code>answer</Text> có thể chứa HTML, dấu phẩy, dấu ngoặc kép và xuống dòng.</li>
        <li><Text code>position</Text> có thể để trống để tự xếp vào cuối danh sách.</li>
      </ul>
      <Paragraph type='secondary' style={{ margin: 0 }}>
        Quá trình nhập chạy tuần tự với thanh tiến trình; dòng lỗi được liệt kê kèm số dòng sau khi hoàn tất.
      </Paragraph>
    </Section>

    <Section icon={<RobotOutlined />} color='#13c2c2' title='Gợi ý câu hỏi bằng AI'>
      <Paragraph style={{ margin: 0 }}>
        <Text strong>Gợi ý bằng AI</Text> nằm cạnh nút <Text strong>Nhập CSV</Text>: AI đọc nội dung của shop,
        sản phẩm, danh mục hoặc trang đang chọn rồi đề xuất câu hỏi và câu trả lời mẫu.
      </Paragraph>
      <OrderedSteps
        items={[
          'Bấm "Gợi ý bằng AI" rồi bấm "Tạo gợi ý"; AI đọc nội dung trong khoảng 15 giây.',
          'Bỏ chọn câu không dùng, sửa lại câu hỏi, câu trả lời và phân loại nếu cần.',
          <>Bấm <Text strong>Thêm N câu đã chọn</Text> để lưu vào danh sách; mỗi câu hỏi được thêm tuần tự và câu lỗi được báo riêng.</>,
        ]}
      />
      <Alert
        type='warning'
        showIcon
        message='Mỗi shop có hạn mức gợi ý mỗi ngày, đặt lại lúc 0h giờ Việt Nam. AI có thể viết sai, nên luôn kiểm tra lại nội dung trước khi lưu.'
      />
    </Section>
    <Section icon={<InboxOutlined />} color='#1677ff' title='Câu hỏi từ khách và AI trả lời tự động'>
      <Paragraph style={{ margin: 0 }}>
        Khi FAQ đã hiển thị trên website, khách có thể <Text strong>đặt câu hỏi ngay tại đó</Text>. AI đọc nội
        dung của trang và bộ FAQ của shop để trả lời tức thì; câu nào AI không trả lời được sẽ chuyển vào
        mục <Link to='/questions'>Câu hỏi của khách</Link> (có badge đếm số câu chờ).
      </Paragraph>
      <OrderedSteps
        items={[
          'Mở mục "Câu hỏi của khách" trong menu bên trái để xem câu hỏi đang chờ.',
          'Bấm "Trả lời", soạn nội dung và lưu — câu hỏi và câu trả lời tự động đăng lên FAQ của trang khách đã hỏi.',
          'Bấm "Bỏ qua" với câu không cần đăng; câu đã xử lý nằm ở hai thẻ còn lại.',
        ]}
      />
      <Alert
        type='info'
        showIcon
        message='Shop nhận email nhắc khi có câu hỏi mới (tối đa 1 thư mỗi 30 phút), gửi tới email liên hệ trong phần Cấu hình cửa hàng của Haravan. AI chỉ trả lời từ nội dung thật của shop và không bịa thông tin khi không có căn cứ.'
      />
    </Section>

    <Section icon={<BarChartOutlined />} color='#389e0d' title='Theo dõi hiệu quả AI'>
      <Paragraph style={{ margin: 0 }}>
        Mục <Link to='/ai-stats'>Hiệu quả AI</Link> cho biết mỗi ngày có bao nhiêu câu hỏi được AI trả lời tự động,
        bao nhiêu câu chuyển cho shop và vì sao (ngoài phạm vi nội dung, quá hạn mức...). Nhiều câu rơi vào
        nhóm chưa trả lời được là dấu hiệu cần bổ sung FAQ cho chủ đề đó.
      </Paragraph>
    </Section>


    <Section icon={<BulbOutlined />} color='#faad14' title='Mẹo sử dụng'>
      <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
        {[
          ['Viết câu hỏi rõ ràng', 'Câu hỏi ngắn, đúng cách khách hàng thường hỏi; tránh thuật ngữ kỹ thuật.'],
          ['Trả lời đầy đủ', 'Dùng danh sách, liên kết và định dạng để câu trả lời dễ đọc.'],
          ['Phân loại nhất quán', 'Dùng cùng một tên phân loại cho cùng chủ đề để danh sách gọn và dễ quản lý.'],
          ['Cập nhật thường xuyên', 'Rà lại FAQ mỗi khi chính sách giao hàng, đổi trả hay bảo hành thay đổi.'],
          ['Chuẩn bị nội dung hàng loạt', 'Với danh sách dài, soạn trong bảng tính rồi nhập CSV theo đúng tiêu đề cột.'],
        ].map(([title, text]) => (
          <div key={title} style={{ background: '#f8fafc', borderRadius: 8, padding: '12px 14px' }}>
            <Text strong style={{ display: 'block', marginBottom: 4 }}>
              {title}
            </Text>
            <Text type='secondary' style={{ fontSize: 13 }}>
              {text}
            </Text>
          </div>
        ))}
      </div>
      <Paragraph type='secondary' style={{ margin: 0 }}>
        Cần hỗ trợ thêm? Xem mục <Link to='/contact'>Liên hệ</Link>.
      </Paragraph>
    </Section>
  </Flex>
);

const Guide = () => (
  <>
    <PageHeader
      title='Hướng dẫn'
      subtitle='Gắn FAQ lên website và sử dụng ứng dụng hằng ngày.'
      crumbs={['Hướng dẫn']}
    />
    <Alert
      type='info'
      showIcon
      style={{ marginBottom: 16 }}
      message='Trước khi bắt đầu'
      description='Mở ứng dụng từ trang quản trị Haravan để đăng nhập. Phiên làm việc có hiệu lực 12 giờ; khi hết hạn, ứng dụng đưa bạn về trang đăng nhập. Khi hết hạn dùng thử, các thao tác thêm, sửa, xóa, sắp xếp, nhập CSV, lưu gợi ý AI, trả lời hoặc bỏ qua câu hỏi khách và cài snippet bị khóa cho đến khi bạn chọn hoặc gia hạn gói trong Haravan Admin.'
    />
    <Tabs
      defaultActiveKey='install'
      size='large'
      items={[
        {
          key: 'install',
          label: (
            <span>
              <CodeOutlined /> Gắn code lên website
            </span>
          ),
          children: <InstallTab />,
        },
        {
          key: 'usage',
          label: (
            <span>
              <AppstoreOutlined /> Sử dụng ứng dụng
            </span>
          ),
          children: <UsageTab />,
        },
      ]}
    />
  </>
);

export default Guide;
