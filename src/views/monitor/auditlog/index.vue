<template>
  <div class="p-2">
 
    <el-card shadow="hover">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table
        ref="loginInfoTableRef"
        v-loading="loading"
        :data="loginInfoList"
        :default-sort="defaultSort"
      >
        <el-table-column
          label="详情"
          align="center"
          prop="title"
          :show-overflow-tooltip="true"
          sortable="custom"
          :sort-orders="['ascending', 'descending']"
        />
        <el-table-column label="变化数据" align="center" prop="changeData" :show-overflow-tooltip="true" />
        <el-table-column label="表名" align="center" prop="tableName" :show-overflow-tooltip="true" />
        <el-table-column label="操作类型" prop="type" align="center" :formatter="formatType">
        </el-table-column>
       
        <el-table-column label="访问时间" align="center" prop="createTime" sortable="custom" :sort-orders="['ascending', 'descending']"  width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.page" v-model:limit="queryParams.size" :total="total" @pagination="getList" />
    </el-card>
  </div>
</template>

<script setup name="Logininfor" lang="ts">
import { list } from '@/api/monitor/auditlog';
import { AuditLogQuery, AuditLogVO } from '@/api/monitor/auditlog/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const loginInfoList = ref<AuditLogVO[]>([]);
const loading = ref(true);
const showSearch = ref(false);

const total = ref(0);

const defaultSort = ref<any>({ prop: 'create_time', order: 'desc' });

const queryFormRef = ref<ElFormInstance>();
const loginInfoTableRef = ref<ElTableInstance>();
// 查询参数
const route = useRoute();
const queryParams = ref<AuditLogQuery>({
  page: 1,
  size: 10,
  logId: route.params.logId as string,
  sort: defaultSort.value.prop,
  order: defaultSort.value.order
});

/** 查询登录日志列表 */
const getList = async () => {
  loading.value = true;
  const res = await list(queryParams.value);
  loginInfoList.value = res.data.rows;
  total.value = parseInt(res.data.total);
  loading.value = false;
};
const formatType =  (row) => {
  if(row.type == 1){
      return '新增 ';
  }else if(row.type == 2){
    return '修改';
  }
  return '删除';
}
onMounted(() => {
  getList();
});
</script>
