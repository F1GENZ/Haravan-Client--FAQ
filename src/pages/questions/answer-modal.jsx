import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Flex, Form, Input, Modal, Spin, Typography, message } from 'antd';
import { usePublishQuestion } from '../../common/QuestionServices';
import { hasAnswerText, ownerLabel, timeAgo } from '../../lib/questions';
import { editorHeightFor } from '../../lib/editor';
import { useCompactViewport } from '../../lib/useCompactViewport';

const { Text } = Typography;

// TinyMCE is only needed once the answer field renders, so the dialog shell stays light.
const TinyEditor = lazy(() => import('../../components/editor'));

const MIN_QUESTION_LENGTH = 3;
const MAX_QUESTION_LENGTH = 500;
const MAX_CATEGORIES_LENGTH = 200;

const AnswerModal = ({ open, question, onClose }) => {
  const [form] = Form.useForm();
  const [editorState, setEditorState] = useState({ ready: false, seed: '' });
  const [editorSession, setEditorSession] = useState(0);
  const [prevMode, setPrevMode] = useState('');
  const bootstrappedIdRef = useRef(null);
  const liveAnswerRef = useRef('');
  const compact = useCompactViewport();
  const editorMode = compact ? 'compact' : 'wide';
  if (prevMode && prevMode !== editorMode) {
    setPrevMode(editorMode);
    if (open) setEditorState((current) => ({ ...current, seed: liveAnswerRef.current }));
  } else if (!prevMode) {
    setPrevMode(editorMode);
  }
  const publishMutation = usePublishQuestion();
  const busy = publishMutation.isPending;
  const questionId = question?.id ?? null;
  const initialQuestionText = question?.question ?? '';
  const editorHeight = editorHeightFor(
    typeof window === 'undefined' ? 0 : window.innerHeight,
    compact
  );
  const meta = useMemo(
    () =>
      question
        ? [
            ownerLabel(question),
            question.author ? `Khách: ${question.author}` : null,
            timeAgo(question.created_at),
          ]
            .filter(Boolean)
            .join(' · ')
        : '',
    [question]
  );

  useEffect(() => {
    if (!open || !questionId) {
      bootstrappedIdRef.current = null;
      liveAnswerRef.current = '';
      setEditorState({ ready: false, seed: '' });
      return;
    }
    if (bootstrappedIdRef.current !== questionId) {
      bootstrappedIdRef.current = questionId;
      liveAnswerRef.current = '';
      setEditorSession((n) => n + 1);
      form.setFieldsValue({ question: initialQuestionText, categories: '', answer: '' });
      setEditorState({ ready: true, seed: '' });
    }
  }, [open, questionId, initialQuestionText, form]);

  const handleSubmit = async () => {
    let values;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    if (!hasAnswerText(values.answer)) {
      message.warning('Câu trả lời chưa có nội dung.');
      return;
    }
    try {
      await publishMutation.mutateAsync({
        id: question.id,
        ownerType: question.owner_type,
        ownerId: question.owner_id,
        question: String(values.question ?? '').trim(),
        answer: values.answer,
        categories: String(values.categories ?? '').trim(),
      });
      onClose();
    } catch {
      // usePublishQuestion already surfaces the server message; keep the draft open.
    }
  };

  return (
    <Modal
      title='Trả lời khách hàng'
      open={open}
      onCancel={() => {
        if (!busy) onClose();
      }}
      onOk={handleSubmit}
      okText='Đăng lên FAQ'
      cancelText='Hủy'
      confirmLoading={busy}
      maskClosable={!busy}
      closable={!busy}
      keyboard={!busy}
      cancelButtonProps={{ disabled: busy }}
      destroyOnHidden
      width={compact ? '94vw' : 720}
    >
      {question ? (
        <>
          <Flex vertical gap={4} style={{ marginBottom: 12 }}>
            <Text strong style={{ fontSize: 15 }}>
              {question.question}
            </Text>
            <Text type='secondary' style={{ fontSize: 12 }}>
              {meta}
            </Text>
          </Flex>
          <Form form={form} layout='vertical' requiredMark='optional'>
            <Form.Item
              label='Câu hỏi hiển thị trên FAQ'
              name='question'
              rules={[
                {
                  validator: (_rule, value) => {
                    const length = String(value ?? '').trim().length;
                    if (length < MIN_QUESTION_LENGTH) {
                      return Promise.reject(new Error('Câu hỏi cần ít nhất 3 ký tự.'));
                    }
                    if (length > MAX_QUESTION_LENGTH) {
                      return Promise.reject(new Error(`Câu hỏi tối đa ${MAX_QUESTION_LENGTH} ký tự.`));
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <Input.TextArea rows={3} maxLength={MAX_QUESTION_LENGTH} showCount />
            </Form.Item>
            <Form.Item
              label='Nhóm câu hỏi (không bắt buộc)'
              name='categories'
              rules={[{ max: MAX_CATEGORIES_LENGTH, message: `Nhóm câu hỏi tối đa ${MAX_CATEGORIES_LENGTH} ký tự.` }]}
            >
              <Input placeholder='Ví dụ: Vận chuyển' maxLength={MAX_CATEGORIES_LENGTH} allowClear />
            </Form.Item>
            <Form.Item label='Câu trả lời' name='answer'>
              <Suspense
                fallback={
                  <Flex justify='center' align='center' style={{ height: editorHeight }}>
                    <Spin />
                  </Flex>
                }
              >
                {editorState.ready ? (
                  <TinyEditor
                    key={`${editorSession}:${questionId}:${editorMode}`}
                    initialValue={editorState.seed}
                    height={editorHeight}
                    compact={compact}
                    onReady={(content) => {
                      liveAnswerRef.current = content;
                      form.setFieldsValue({ answer: content });
                    }}
                    onEditorChange={(content) => {
                      liveAnswerRef.current = content;
                      form.setFieldsValue({ answer: content });
                    }}
                  />
                ) : (
                  <Flex justify='center' align='center' style={{ height: editorHeight }}>
                    <Spin />
                  </Flex>
                )}
              </Suspense>
            </Form.Item>
          </Form>
        </>
      ) : (
        <Alert type='warning' showIcon message='Câu hỏi không còn ở danh sách chờ.' />
      )}
    </Modal>
  );
};

export default AnswerModal;
