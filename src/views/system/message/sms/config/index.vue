<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item label="名称" prop="name">
              <el-input v-model="queryParams.name" placeholder="请输入名称" clearable @keyup.enter="handleQuery" />
            </el-form-item>
             <el-form-item label="厂商名称" prop="supplier">
              <el-select v-model="queryParams.supplier" placeholder="请选择厂商" clearable>
                <el-option v-for="dict in sys_sms_type" :key="dict.value" :label="dict.label" :value="dict.value" />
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
            <el-button v-hasPermi="['message:smsConfig:add']" type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['message:smsConfig:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">
              删除
            </el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="smsList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="false" label="参数主键" align="center" prop="id" />
        <el-table-column label="名称" align="center" prop="name" :show-overflow-tooltip="true" />
        <el-table-column label="厂商名称" align="center" prop="supplier" :show-overflow-tooltip="true" />
        <el-table-column label="accessKey" align="center" prop="accessKey" :show-overflow-tooltip="true" />
        <el-table-column label="accessKeySecret" align="center" prop="secretKey" :show-overflow-tooltip="true" />
        <el-table-column label="短信签名" align="center" prop="signature" :show-overflow-tooltip="true" />
        <el-table-column label="创建时间" align="center" prop="createTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="150" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="修改" placement="top">
              <el-button v-hasPermi="['message:smsConfig:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button v-hasPermi="['message:smsConfig:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <pagination v-show="total > 0" v-model:page="queryParams.page" v-model:limit="queryParams.size" :total="total" @pagination="getList" />
    </el-card>

    <!-- 添加或修改参数配置对话框 -->
    <el-dialog v-model="dialog.visible" :title="dialog.title" width="500px" append-to-body>
      <el-form ref="configFormRef" :model="form" :rules="rules" label-width="105px">
        <el-form-item label="厂商名称" prop="supplier">
          <el-select v-model="form.supplier" placeholder="请选择厂商" clearable>
            <el-option v-for="dict in sys_sms_type" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入名称" />
        </el-form-item>
        <el-form-item label="accessKey" prop="accessKey">
          <el-input v-model="form.accessKey" placeholder="请输入accessKey" />
        </el-form-item>
        <el-form-item label="secretKey" prop="secretKey">
          <el-input v-model="form.secretKey" placeholder="请输入secretKey" />
        </el-form-item>
        <el-form-item label="短信签名" prop="signature">
          <el-input v-model="form.signature" placeholder="请输入短信签名" />
        </el-form-item>
        <el-form-item label="权重" prop="weight">
          <el-input v-model="form.weight" placeholder="请输入权重" />
        </el-form-item>
        <el-form-item label="重试间隔" prop="retryInterval">
          <el-input v-model="form.retryInterval" placeholder="请输入重试间隔" />
        </el-form-item>
         <el-form-item label="重试次数" prop="maxRetries">
          <el-input v-model="form.maxRetries" placeholder="请输入重试次数" />
        </el-form-item>
         <el-form-item label="发送上限" prop="maximum">
          <el-input v-model="form.maximum" placeholder="请输入发送上限" />
        </el-form-item>
         <el-form-item label="厂商配置" prop="supplierConfig">
          <el-input v-model="form.supplierConfig" placeholder="请输入厂商配置" />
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
import { listConfig, getInfo, addConfig, updateConfig, delConfig } from '@/api/system/message/sms/config';
import { MessageSmsConfigQuery, MessageSmsConfigVO, MessageSmsConfigForm } from '@/api/system/message/sms/config/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { sys_sms_type } = toRefs<any>(proxy?.useDict('sys_sms_type'));

const smsList = ref<MessageSmsConfigVO[]>([]);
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

const initFormData: MessageSmsConfigForm = {
  id: undefined,
  name: '',
  supplier: '',
  accessKey: '',
  secretKey: '',
  signature: '',
  weight: undefined,
  retryInterval: undefined,
  maxRetries: undefined,
  maximum: undefined,
  supplierConfig: ''
};
const data = reactive<PageData<MessageSmsConfigForm, MessageSmsConfigQuery>>({
  form: { ...initFormData },
  queryParams: {
    page: 1,
    size: 10,
    name: '',
    supplier: ''
  },
  rules: {
    supplier: [{ required: true, message: '选择厂商名称', trigger: 'change' }],
    name: [{ required: true, message: '名称不能为空', trigger: 'blur' }],
    accessKey: [{ required: true, message: 'accessKey不能为空', trigger: 'blur' }],
    secretKey: [{ required: true, message: 'secretKey不能为空', trigger: 'blur' }],
    signature: [{ required: true, message: '短信签名不能为空', trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询参数列表 */
const getList = async () => {
  loading.value = true;
  const res = await listConfig(queryParams.value);
  smsList.value = res.data.rows;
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
const handleSelectionChange = (selection: MessageSmsConfigVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};
/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加配置';
};
/** 修改按钮操作 */
const handleUpdate = async (row?: MessageSmsConfigVO) => {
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
      form.value.id ? await updateConfig(form.value) : await addConfig(form.value);
      proxy?.$modal.msgSuccess('操作成功');
      dialog.visible = false;
      await getList();
    }
  });
};
/** 删除按钮操作 */
const handleDelete = async (row?: MessageSmsConfigVO) => {
  const id = row?.id || ids.value;
  await proxy?.$modal.confirm('是否确认删"' + id + '"的数据项？');
  await delConfig(id);
  await getList();
  proxy?.$modal.msgSuccess('删除成功');
};

onMounted(() => {
  getList();
});
</script>
