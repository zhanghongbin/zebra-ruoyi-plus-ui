<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item label="邮箱" prop="mail">
              <el-input v-model="queryParams.mail" placeholder="请输入邮箱" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="模版编号" prop="code">
              <el-input v-model="queryParams.code" placeholder="请输入模版编号" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="模版名称" prop="name">
              <el-input v-model="queryParams.name" placeholder="请输入模版名称" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="状态" prop="status">
              <el-select v-model="queryParams.status" placeholder="状态" clearable>
                <el-option v-for="dict in sys_normal_disable" :key="dict.value" :label="dict.label" :value="dict.value*1" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
              <el-button icon="Refresh" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>
    <el-card shadow="hover">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button v-hasPermi="['message:mailTemplate:add']" type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['message:mailTemplate:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">
              删除
            </el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="mailTemplateList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="false" label="参数主键" align="center" prop="id" />
        <el-table-column label="邮箱" align="center" prop="mail" :show-overflow-tooltip="true" />
        <el-table-column label="模版编号" align="center" prop="code" :show-overflow-tooltip="true" />
        <el-table-column label="模版名称" align="center" prop="name" :show-overflow-tooltip="true" />
        <el-table-column label="邮件标题" align="center" prop="title" :show-overflow-tooltip="true" />
        <el-table-column label="邮件内容" align="center" prop="content" :show-overflow-tooltip="true" />
        <el-table-column label="是否启用" align="center" prop="status">
          <template #default="scope">
            <el-switch v-model="scope.row.status" :active-value="0" :inactive-value="1" @change="handleStatusChange(scope.row)"></el-switch>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" align="center" prop="createTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="150" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="修改" placement="top">
              <el-button v-hasPermi="['message:mailTemplate:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
            </el-tooltip>
             <el-tooltip content="测试" placement="top">
              <el-button :disabled="scope.row.status === 1" v-hasPermi="['message:mailTemplate:send']" link type="primary" icon="message" @click="handleTest(scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button v-hasPermi="['message:mailTemplate:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <pagination v-show="total > 0" v-model:page="queryParams.page" v-model:limit="queryParams.size" :total="total" @pagination="getList" />
    </el-card>

    <!-- 添加或修改参数配置对话框 -->
    <el-dialog v-model="dialog.visible" :title="dialog.title" width="500px" append-to-body>
      <el-form ref="configFormRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="邮箱" prop="configId">
          <el-select v-model="form.configId">
            <el-option v-for="m in mailList" :key="m.id" :label="m.mail" :value="m.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="模版编号" prop="code">
          <el-input v-model="form.code" placeholder="请输入模版编号" />
        </el-form-item>
        <el-form-item label="模版名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入邮箱密码" />
        </el-form-item>
        <el-form-item label="邮件标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入邮件标题" />
        </el-form-item>
        <el-form-item label="邮件内容" prop="content">
          <el-input v-model="form.content" type="textarea" size="large" placeholder="请输入邮件内容"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
     <!-- 邮件发送 -->
    <el-dialog v-model="sendDialog.visible" :title="sendDialog.title" width="500px" append-to-body>
      <el-form ref="sendFormRef" :model="sendForm" :rules="sendRules" label-width="100px">
        <el-form-item label="邮件内容" prop="content">
          <el-input v-model="sendForm.content" disabled type="textarea" size="large"></el-input>
        </el-form-item>
        <el-form-item label="收件邮箱" prop="receiveMail">
          <el-input v-model="sendForm.receiveMail" placeholder="请输入收件邮箱" />
        </el-form-item>
        <el-form-item v-for="param in sendForm.params" :key="param" :label="'参数 {' + param + '}'" :prop="'templateContentParam.' + param">
          <el-input v-model="sendForm.templateContentParam[param]" :placeholder="'请输入 ' + param + ' 参数'" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="sendSubmitForm">确 定</el-button>
          <el-button @click="sendCancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Account" lang="ts">
import { listTemplate, getInfo, addTemplate, updateTemplate, delTemplate, changeStatus, send } from '@/api/system/message/mail/template';
import {
  MessageMailTemplateQuery,
  MessageMailTemplateVO,
  MessageMailTemplateForm,
  MessageMailSendForm
} from '@/api/system/message/mail/template/types';
import { listMail } from '@/api/system/message/mail/account';
import { MessageMailConfigVO } from '@/api/system/message/mail/account/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { sys_normal_disable } = toRefs<any>(proxy?.useDict('sys_normal_disable'));

const mailTemplateList = ref<MessageMailTemplateVO[]>([]);
const mailList = ref<MessageMailConfigVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const configFormRef = ref<ElFormInstance>();
const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const sendDialog = reactive<DialogOption>({
  visible: false,
  title: ''
});
const sendFormRef = ref<ElFormInstance>();

const initFormData: MessageMailTemplateForm = {
  id: undefined,
  configId: undefined,
  code: '',
  name: '',
  title: '',
  content: '',
  status: 0
};
const data = reactive<PageData<MessageMailTemplateForm, MessageMailTemplateQuery>>({
  form: { ...initFormData },
  queryParams: {
    page: 1,
    size: 10,
    code: '',
    name: '',
    mail: '',
    status: 0
  },
  rules: {
    configId: [{ required: true, message: '邮箱不能为空', trigger: 'blur' }],
    code: [{ required: true, message: '模版编号不能为空', trigger: 'blur' }],
    name: [{ required: true, message: '模版名称不能为空', trigger: 'blur' }],
    title: [{ required: true, message: '邮件标题不能为空', trigger: 'blur' }],
    content: [{ required: true, message: '邮件内容不能为空', trigger: 'blur' }]
  }
});

const sendData = reactive({
  sendForm: {
    templateCode: '',
    receiveMail: '',
    params: [],
    templateContentParam: new Map(),
    content: ''
  },
  sendRules: {
    receiveMail: [{ required: true, message: '收件邮箱不能为空', trigger: 'blur' }],
    templateContentParam: {}
  }
});

const { queryParams, form, rules } = toRefs(data);
const { sendForm, sendRules } = toRefs(sendData);
/** 查询参数列表 */
const getList = async () => {
  loading.value = true;
  const res = await listTemplate(queryParams.value);
  mailTemplateList.value = res.data.rows;
  total.value = parseInt(res.data.total);
  loading.value = false;
};
/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
};
/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  configFormRef.value?.resetFields();
};
/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.page = 1;
  getList();
};
/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};
/** 多选框选中数据 */
const handleSelectionChange = (selection: MessageMailTemplateVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};
/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  getMailList();
  dialog.visible = true;
  dialog.title = '添加帐号';
};
const getMailList = async () => {
  const mailResult = await listMail({
    page: 1,
    size: 100
  });
  mailList.value = mailResult.data.rows;
};
/** 修改按钮操作 */
const handleUpdate = async (row?: MessageMailTemplateVO) => {
  reset();
  getMailList();
  const id = row?.id;
  const res = await getInfo(id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改帐号';
};

const handleTest = async (row?: MessageMailTemplateVO) => {
  sendFormRef.value?.resetFields();
  const id = row?.id;
  const res = await getInfo(id);
  sendForm.value.content = res.data.content;
  sendForm.value.templateCode = res.data.code;
  sendForm.value.params = res.data.params;
  sendDialog.visible = true;
  sendDialog.title = '发送邮件';
  sendRules.value.templateContentParam = res.data.params.reduce((obj, item) => {
    obj[item] = { required: true, message: '参数 ' + item + ' 不能为空', trigger: 'blur' };
    return obj;
  }, {});
  sendForm.value.templateContentParam = res.data.params.reduce((obj, item) => {
    obj[item] = ''; // 给每个动态属性赋值，避免无法读取
    return obj;
  }, {});
};

/** 取消按钮 */
const sendCancel = () => {
  sendFormRef.value?.resetFields();
  sendDialog.visible = false;
};

const sendSubmitForm = () => {
  sendFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      const res = await send({
        'receiveMail': sendForm.value.receiveMail,
        'templateCode': sendForm.value.templateCode,
        'templateContentParam': sendForm.value.templateContentParam
      });
      if (res.data) {
       proxy?.$modal.msgSuccess('发送成功');
      }else{
        proxy?.$modal.msgError('发送失败');
      }
      sendDialog.visible = false;
    }
  });
};

/** 提交按钮 */
const submitForm = () => {
  configFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      form.value.id ? await updateTemplate(form.value) : await addTemplate(form.value);
      proxy?.$modal.msgSuccess('操作成功');
      dialog.visible = false;
      await getList();
    }
  });
};

const handleStatusChange = async (row: MessageMailTemplateVO) => {
  let text = row.status === 0 ? '启用' : '停用';
  try {
    await proxy?.$modal.confirm('确认要"' + text + '""' + row.name + '"模版吗?');
    const data = {
      'id': row.id,
      'status': row.status
    };
    await changeStatus(data);
    proxy?.$modal.msgSuccess(text + '成功');
  } catch {
    row.status = row.status === 0 ? 1 : 0;
  }
};

/** 删除按钮操作 */
const handleDelete = async (row?: MessageMailTemplateVO) => {
  const id = row?.id || ids.value;
  await proxy?.$modal.confirm('是否确认删"' + id + '"的数据项？');
  await delTemplate(id);
  await getList();
  proxy?.$modal.msgSuccess('删除成功');
};

onMounted(() => {
  getList();
});
</script>
