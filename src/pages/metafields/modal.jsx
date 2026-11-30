import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { AutoComplete, Button, Flex, Form, Input, Modal, Spin } from 'antd';
import { useCreateFaq, useUpdateFaq } from '../../common/MetafieldsServices';
import {
  buildFaqPayload,
  faqAnswerToSave,
  createFaqKey,
  faqEditorBaseline,
  faqFormValues,
  isCompliantFaqKey,
  isFaqFormDirty,
} from '../../lib/faq';
import { editorHeightFor } from '../../lib/editor';
import { useCompactViewport } from '../../lib/useCompactViewport';

// TinyMCE is only needed once the answer field renders, so the dialog shell stays light.
const TinyEditor = lazy(() => import('../../components/editor'));

// Leaves room for the header, the fields above the answer and the footer button row.
const DESKTOP_BODY_MAX_HEIGHT = 'calc(100dvh - 240px)';

const ModalMetafields = ({
  open,
  onClose,
  editing,
  type,
  objectid,
  nextPosition,
  entries,
  canWrite,
}) => {
  const [form] = Form.useForm();
  const [dirty, setDirty] = useState(false);
  // The editor mounts only once the open effect seeded the form, so a session never starts
  // from the previous question's content or from a stale TinyMCE instance.
  const [editorState, setEditorState] = useState({ ready: false, seed: '' });
  const [editorSession, setEditorSession] = useState(0);
  const [prevMode, setPrevMode] = useState('');
  const editorBootstrappedRef = useRef(false);
  const prevOpenRef = useRef(false);
  const initialValuesRef = useRef(null);
  const storedAnswerRef = useRef('');
  const liveAnswerRef = useRef('');
  if (initialValuesRef.current === null) initialValuesRef.current = faqFormValues(null);
  const compact = useCompactViewport();
  const editorMode = compact ? 'compact' : 'wide';
  if (prevMode && prevMode !== editorMode) {
    setPrevMode(editorMode);
    if (open) setEditorState((current) => ({ ...current, seed: liveAnswerRef.current }));
  } else if (!prevMode) {
    setPrevMode(editorMode);
  }
  const createFaqMutation = useCreateFaq();
  const updateFaqMutation = useUpdateFaq();
  const submitting = createFaqMutation.isPending || updateFaqMutation.isPending;
  const isEditing = Boolean(editing);
  const editorHeight = editorHeightFor(
    typeof window === 'undefined' ? 0 : window.innerHeight,
    compact
  );

  const categorySuggestions = useMemo(() => {
    const categories = new Set();
    (entries ?? []).forEach((entry) => {
      const category = String(entry.parsedValue?.categories ?? '').trim();
      if (category) categories.add(category);
    });
    return [...categories].sort((a, b) => a.localeCompare(b, 'vi'));
  }, [entries]);

  useEffect(() => {
    const justOpened = open && !prevOpenRef.current;
    prevOpenRef.current = open;
    if (!open) return;
    if (justOpened) setEditorSession((n) => n + 1);
    const initial = faqFormValues(editing);
    initialValuesRef.current = initial;
    storedAnswerRef.current = initial.answer;
    liveAnswerRef.current = initial.answer;
    form.setFieldsValue(initial);
    setDirty(false);
    editorBootstrappedRef.current = false;
    setEditorState({ ready: true, seed: initial.answer });
  }, [open, editing, form]);

  const syncDirty = (values) => setDirty(isFaqFormDirty(initialValuesRef.current, values));

  const handleEditorReady = (content) => {
    liveAnswerRef.current = content;
    if (editorBootstrappedRef.current) return;
    editorBootstrappedRef.current = true;
    const baseline = faqEditorBaseline(initialValuesRef.current, content);
    initialValuesRef.current = baseline;
    form.setFieldsValue({ answer: content });
    setDirty(isFaqFormDirty(baseline, form.getFieldsValue(true)));
  };

  const requestClose = () => {
    if (submitting) return;
    if (!dirty) {
      onClose();
      return;
    }
    Modal.confirm({
      title: 'Bỏ các thay đổi chưa lưu?',
      content: 'Câu hỏi, câu trả lời và phân loại vừa nhập sẽ không được lưu.',
      okText: 'Bỏ thay đổi',
      cancelText: 'Tiếp tục chỉnh sửa',
      okButtonProps: { danger: true },
      onOk: onClose,
    });
  };

  const handleSubmit = async (values) => {
    const payload = buildFaqPayload({
      type,
      objectid,
      metafieldid: isEditing ? editing.id : undefined,
      key:
        isEditing && isCompliantFaqKey(editing.key)
          ? editing.key
          : createFaqKey(),
      question: values.question,
      answer: faqAnswerToSave(
        values.answer,
        initialValuesRef.current.answer,
        storedAnswerRef.current
      ),
      categories: values.categories,
      position: isEditing ? editing.position : nextPosition,
    });

    try {
      if (isEditing) {
        await updateFaqMutation.mutateAsync(payload);
      } else {
        await createFaqMutation.mutateAsync(payload);
      }
      onClose();
    } catch {
      // The mutation hook already showed the error message.
    }
  };

  return (
    <Modal
      width={compact ? '100vw' : 960}
      style={compact ? { top: 0, margin: 0, paddingBottom: 0, maxWidth: '100vw' } : undefined}
      styles={{
        content: compact
          ? {
              height: '100dvh',
              display: 'flex',
              flexDirection: 'column',
              borderRadius: 0,
              padding: 0,
            }
          : undefined,
        header: compact ? { marginBottom: 0, padding: '12px 48px 8px 16px' } : undefined,
        body: compact
          ? { flex: 1, minHeight: 0, overflowY: 'auto', padding: '8px 16px 16px' }
          : { maxHeight: DESKTOP_BODY_MAX_HEIGHT, overflowY: 'auto' },
        footer: compact
          ? { margin: 0, padding: '12px 16px', borderTop: '1px solid #edf1f7' }
          : undefined,
      }}
      centered={!compact}
      title={isEditing ? 'Chỉnh sửa câu hỏi' : 'Thêm câu hỏi mới'}
      open={open}
      onCancel={requestClose}
      maskClosable={false}
      destroyOnHidden
      afterClose={() => setEditorState({ ready: false, seed: '' })}
      footer={
        <Flex justify='flex-end' gap={8}>
          <Button onClick={requestClose} disabled={submitting}>
            Hủy
          </Button>
          <Button
            type='primary'
            onClick={() => form.submit()}
            loading={submitting}
            disabled={!canWrite}
          >
            Lưu
          </Button>
        </Flex>
      }
    >
      <Form
        form={form}
        layout='vertical'
        className='w-full'
        onFinish={handleSubmit}
        onValuesChange={(_, allValues) => syncDirty(allValues)}
      >
        <Form.Item
          label='Câu hỏi'
          name='question'
          rules={[
            { required: true, message: 'Vui lòng nhập nội dung câu hỏi!' },
            {
              validator: (_rule, value) => {
                const len = String(value ?? '').trim().length;
                if (len < 3) return Promise.reject(new Error('Câu hỏi không được ngắn hơn 3 ký tự!'));
                if (len > 500) return Promise.reject(new Error('Câu hỏi không được vượt quá 500 ký tự!'));
                return Promise.resolve();
              },
            },
          ]}
        >
          <Input placeholder='Nhập câu hỏi...' maxLength={500} required />
        </Form.Item>
        <Form.Item
          label='Phân loại câu hỏi (không bắt buộc)'
          name='categories'
          rules={[
            { max: 200, message: 'Phân loại không được vượt quá 200 ký tự!' },
          ]}
          extra={
            categorySuggestions.length > 0
              ? `Gợi ý: ${categorySuggestions.length} phân loại đã có sẵn`
              : null
          }
        >
          <AutoComplete
            maxLength={200}
            placeholder={
              categorySuggestions.length > 0
                ? 'Nhập phân loại hoặc chọn từ danh sách gợi ý...'
                : 'Nhập phân loại câu hỏi...'
            }
            options={categorySuggestions.map((category) => ({
              value: category,
              label: category,
            }))}
            filterOption={(inputValue, option) =>
              option.value.toLowerCase().includes(inputValue.toLowerCase())
            }
            allowClear
            showSearch
            style={{ width: '100%' }}
            notFoundContent={
              categorySuggestions.length === 0
                ? 'Chưa có phân loại nào'
                : 'Không tìm thấy'
            }
          />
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
                key={`${editorSession}:${editing?.id ?? 'new'}:${editorMode}`}
                initialValue={editorState.seed}
                height={editorHeight}
                compact={compact}
                onReady={handleEditorReady}
                onEditorChange={(content) => {
                  liveAnswerRef.current = content;
                  form.setFieldsValue({ answer: content });
                  syncDirty(form.getFieldsValue(true));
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
    </Modal>
  );
};

export default ModalMetafields;
