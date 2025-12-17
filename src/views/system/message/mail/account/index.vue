<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item label="邮箱" prop="mail">
              <el-input v-model="queryParams.mail" placeholder="请输入邮箱" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="邮箱帐号" prop="username">
              <el-input v-model="queryParams.username" placeholder="请输入邮箱帐号" clearable @keyup.enter="handleQuery" />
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
            <el-button v-hasPermi="['message:mailConfig:add']" type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['message:mailConfig:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">
              删除
            </el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="mailList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="false" label="参数主键" align="center" prop="id" />
        <el-table-column label="邮箱" align="center" prop="mail" :show-overflow-tooltip="true" />
        <el-table-column label="邮箱帐号" align="center" prop="username" :show-overflow-tooltip="true" />
        <el-table-column label="SMTP服务器" align="center" prop="smtpHost" :show-overflow-tooltip="true" />
        <el-table-column label="SMTP端口" align="center" prop="smtpPort" :show-overflow-tooltip="true" />
        <el-table-column label="是否开启SSL" align="center" prop="sslEnabled">
          <template #default="scope">
            <dict-tag :options="sys_yes_no" :value="scope.row.sslEnabled" />
          </template>
        </el-table-column>
        <el-table-column label="是否开启验证" align="center" prop="authEnabled">
          <template #default="scope">
            <dict-tag :options="sys_yes_no" :value="scope.row.authEnabled" />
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
              <el-button v-hasPermi="['message:mailConfig:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button v-hasPermi="['message:mailConfig:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <pagination v-show="total > 0" v-model:page="queryParams.page" v-model:limit="queryParams.size" :total="total" @pagination="getList" />
    </el-card>

    <!-- 添加或修改参数配置对话框 -->
    <el-dialog v-model="dialog.visible" :title="dialog.title" width="500px" append-to-body>
      <el-form ref="configFormRef" :model="form" :rules="rules" label-width="105px">
        <el-form-item label="邮箱" prop="mail">
          <el-input v-model="form.mail" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="邮箱帐号" prop="username">
          <el-input v-model="form.username" placeholder="请输入邮箱帐号" />
        </el-form-item>
        <el-form-item label="邮箱密码" prop="password">
          <el-input v-model="form.password" type="password" placeholder="请输入邮箱密码" />
        </el-form-item>
        <el-form-item label="SMTP服务器" prop="smtpHost">
          <el-input v-model="form.smtpHost" placeholder="请输入SMTP服务器" />
        </el-form-item>
        <el-form-item label="SMTP端口" prop="smtpPort">
          <el-input v-model="form.smtpPort" placeholder="请输入SMTP端口" />
        </el-form-item>
        <el-form-item label="是否开启SSL" prop="sslEnabled">
          <el-radio-group v-model="form.sslEnabled">
            <el-radio v-for="dict in sys_yes_no" :key="dict.value" :value="dict.value">{{ dict.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="是否开启验证" prop="authEnabled">
          <el-radio-group v-model="form.authEnabled">
            <el-radio v-for="dict in sys_yes_no" :key="dict.value" :value="dict.value">{{ dict.label }}</el-radio>
        </el-radio-group>
        </el-form-item>
        <el-form-item label="重试间隔" prop="retryInterval">
          <el-input v-model="form.retryInterval" placeholder="请输入重试间隔" />
        </el-form-item>
         <el-form-item label="重试次数" prop="maxRetries">
          <el-input v-model="form.maxRetries" placeholder="请输入重试次数" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Account" lang="ts">
import { listMail, getInfo, addMail, updateMail, delMail } from '@/api/system/message/mail/account';
import { MessageMailConfigQuery, MessageMailConfigVO, MessageMailConfigForm } from '@/api/system/message/mail/account/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { sys_yes_no } = toRefs<any>(proxy?.useDict('sys_yes_no'));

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

const initFormData: MessageMailConfigForm = {
  id: undefined,
  mail: '',
  username: '',
  password: '',
  email: '',
  smtpHost: '',
  smtpPort: '',
  authEnabled: 'Y',
  sslEnabled: 'Y',
  retryInterval: undefined,
  maxRetries: undefined
};
const data = reactive<PageData<MessageMailConfigForm, MessageMailConfigQuery>>({
  form: { ...initFormData },
  queryParams: {
    page: 1,
    size: 10,
    mail: '',
    username: ''
  },
  rules: {
    mail: [{ required: true, message: '邮箱不能为空', trigger: 'blur' }],
    username: [{ required: true, message: '邮箱帐号不能为空', trigger: 'blur' }],
    password: [{ required: true, message: '邮箱密码不能为空', trigger: 'blur' }],
    smtpHost: [{ required: true, message: 'SMTP服务器不能为空', trigger: 'blur' }],
    smtpPort: [
      { required: true, message: 'SMTP端口不能为空', trigger: 'blur' },
      { pattern: /^-?\d+$/, message: '请输入有效数字', trigger: 'blur' }
    ]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询参数列表 */
const getList = async () => {
  loading.value = true;
  const res = await listMail(queryParams.value);
  mailList.value = res.data.rows;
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
const handleSelectionChange = (selection: MessageMailConfigVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};
/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加帐号';
};
/** 修改按钮操作 */
const handleUpdate = async (row?: MessageMailConfigVO) => {
  reset();
  const id = row?.id;
  const res = await getInfo(id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改帐号';
};
/** 提交按钮 */
const submitForm = () => {
  configFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      form.value.id ? await updateMail(form.value) : await addMail(form.value);
      proxy?.$modal.msgSuccess('操作成功');
      dialog.visible = false;
      await getList();
    }
  });
};
/** 删除按钮操作 */
const handleDelete = async (row?: MessageMailConfigVO) => {
  const id = row?.id || ids.value;
  await proxy?.$modal.confirm('是否确认删"' + id + '"的数据项？');
  await delMail(id);
  await getList();
  proxy?.$modal.msgSuccess('删除成功');
};

onMounted(() => {
  getList();
});
</script>
