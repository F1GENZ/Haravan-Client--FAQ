import { Button, Flex, Result } from "antd";
import { useNavigate } from "react-router-dom";

const NotFound = () => {
  const navigate = useNavigate();
  return (
    <Flex justify="center" align="center" style={{ minHeight: 360, padding: 24 }}>
      <Result
        status="404"
        title="Không tìm thấy trang"
        subTitle="Đường dẫn bạn truy cập không tồn tại hoặc không thuộc phạm vi hỗ trợ của F1GENZ FAQ."
        extra={
          <Button type="primary" onClick={() => navigate("/")}>
            Về trang chủ
          </Button>
        }
      />
    </Flex>
  );
};

export default NotFound;
