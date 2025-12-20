<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="queryParams.phone" placeholder="请输入手机号" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="模版名称" prop="templateName">
              <el-input v-model="queryParams.templateName" placeholder="请输入模版名称" clearable @keyup.enter="handleQuery" />
            </el-form-item>
              <el-form-item label="厂商名称" prop="configName">
              <el-input v-model="queryParams.configName" placeholder="请输入厂商名称" clearable @keyup.enter="handleQuery" />
            </el-form-item>
              <el-form-item label="时间" style="width: 308px">
              <el-date-picker
                v-model="dateRange"
                value-format="YYYY-MM-DD HH:mm:ss"
                type="daterange"
                range-separator="-"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"
              ></el-date-picker>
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
            <el-button v-hasPermi="['message:smsLog:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">
              删除
            </el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="mailList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="false" label="参数主键" align="center" prop="id" />
        <el-table-column label="厂商名称" align="center" prop="configName" :show-overflow-tooltip="true" />
        <el-table-column label="模版名称" align="center" prop="templateName" :show-overflow-tooltip="true" />
        <el-table-column label="手机号" align="center" prop="phone" :show-overflow-tooltip="true" />
        <el-table-column label="短信参数" align="center" prop="params" :show-overflow-tooltip="true" />
        <el-table-column label="响应内容" align="center" prop="receiveMsg" :show-overflow-tooltip="true" />
        <el-table-column label="发送状态" align="center" prop="sendStatus">
          <template #default="scope">
            <dict-tag :options="sys_common_status" :value="scope.row.sendStatus" />
          </template>
        </el-table-column>
        <el-table-column label="创建时间" align="center" prop="createTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="150" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="删除" placement="top">
              <el-button v-hasPermi="['message:smsLog:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <pagination v-show="total > 0" v-model:page="queryParams.page" v-model:limit="queryParams.size" :total="total" @pagination="getList" />
    </el-card>
  </div>
</template>

<script setup name="Account" lang="ts">
import { listLog, getInfo, delLog } from '@/api/system/message/sms/log';
import { MessageSmsLogQuery, MessageSmsLogVO } from '@/api/system/message/sms/log/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { sys_common_status } = toRefs<any>(proxy?.useDict('sys_common_status'));

const mailList = ref<MessageSmsLogVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const dateRange = ref<[DateModelType, DateModelType]>(['', '']);
const queryFormRef = ref<ElFormInstance>();

// 查询参数
const queryParams = ref<MessageSmsLogQuery>({
  page: 1,
  size: 10,
  templateName: '',
  phone: '',
  configName: ''
});

/** 查询参数列表 */
const getList = async () => {
  loading.value = true;
  const res = await listLog(proxy?.addDateRange(queryParams.value, dateRange.value));
  mailList.value = res.data.rows;
  total.value = parseInt(res.data.total);
  loading.value = false;
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.page = 1;
  getList();
};
/** 重置按钮操作 */
const resetQuery = () => {
  dateRange.value = ['', ''];
  queryFormRef.value?.resetFields();
  handleQuery();
};
/** 多选框选中数据 */
const handleSelectionChange = (selection: MessageSmsLogVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 删除按钮操作 */
const handleDelete = async (row?: MessageSmsLogVO) => {
  const id = row?.id || ids.value;
  await proxy?.$modal.confirm('是否确认删"' + id + '"的数据项？');
  await delLog(id);
  await getList();
  proxy?.$modal.msgSuccess('删除成功');
};

onMounted(() => {
  getList();
});
</script>
