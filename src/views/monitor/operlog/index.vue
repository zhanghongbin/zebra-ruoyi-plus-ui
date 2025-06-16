<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item label="操作地址" prop="operIp">
              <el-input v-model="queryParams.operIp" placeholder="请输入操作地址" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="系统模块" prop="moduleName">
              <el-input v-model="queryParams.moduleName" placeholder="请输入系统模块" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="操作人员" prop="nickName">
              <el-input v-model="queryParams.nickName" placeholder="请输入操作人员" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="类型" >
              <el-select v-model="queryParams.businessType"  placeholder="操作类型"  clearable >
                <el-option  label="新增" :value="1" />
                <el-option  label="修改" :value="2" />
                <el-option  label="删除" :value="3" />
                <el-option  label="授权" :value="4" />
                <el-option  label="导出" :value="5" />
                <el-option  label="导入" :value="6" />
                <el-option  label="其它" :value="0" />
                
              </el-select>
            </el-form-item>
            <el-form-item label="状态" prop="status" >
              <el-select v-model="queryParams.status" placeholder="操作状态" clearable>
                <el-option v-for="dict in sys_common_status" :key="dict.value" :label="dict.label" :value="dict.value*1" />
              </el-select>
            </el-form-item>
            <el-form-item label="操作时间" style="width: 308px">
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
            <el-button v-hasPermi="['monitor:operlog:export']" type="warning" plain icon="Download" @click="handleExport">导出</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table
        ref="operLogTableRef"
        v-loading="loading"
        :data="operlogList"
        :default-sort="defaultSort"
        @sort-change="handleSortChange"
      >
      <el-table-column
          label="用户名"
          align="center"
          prop="nickName"
          :show-overflow-tooltip="true"
          sortable="custom"
          :sort-orders="['descending', 'ascending']"
        />
        <el-table-column label="描述" align="center" prop="title" :show-overflow-tooltip="true" />
        <el-table-column label="系统模块" align="center" prop="moduleName" :show-overflow-tooltip="true" />
        
        <el-table-column label="操作类型" align="center" prop="businessType" :formatter="formatBusinessType"
        </el-table-column>
        
        <el-table-column label="操作地址" align="center" prop="operIp" width="130" :show-overflow-tooltip="true" />
        <el-table-column label="操作状态" align="center" prop="status">
          <template #default="scope">
            <dict-tag :options="sys_common_status" :value="scope.row.status" />
          </template>
        </el-table-column>
        <el-table-column label="操作日期" align="center" prop="createTime" width="180" sortable="custom" :sort-orders="['descending', 'ascending']">
          <template #default="scope">
            <span>{{ parseTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" fixed="right" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="审计详情" placement="top">
              <el-button v-hasPermi="['monitor:auditlog:list']" link type="primary" icon="View" @click="handleView(scope.row)"> </el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.page" v-model:limit="queryParams.size" :total="total" @pagination="getList" />
    </el-card>
    <!-- 操作日志详细 -->
    <el-dialog v-model="dialog.visible" title="操作日志详细" width="700px" append-to-body>
      <el-form :model="form" label-width="100px">
        <el-row>
          <el-col :span="24">
            <el-form-item label="登录信息：">{{ form.operName }} / {{ form.deptName }} / {{ form.operIp }} / {{ form.operLocation }}</el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="请求信息：">{{ form.requestMethod }} {{ form.operUrl }}</el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="操作模块：">{{ form.title }} / {{ typeFormat(form) }}</el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="操作方法：">{{ form.method }}</el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="请求参数：">{{ form.operParam }}</el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="返回参数：">{{ form.jsonResult }}</el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="操作状态：">
              <div v-if="form.status === 0">正常</div>
              <div v-else-if="form.status === 1">失败</div>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="消耗时间：">{{ form.costTime }}毫秒</el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="操作时间：">{{ parseTime(form.operTime) }}</el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item v-if="form.status === 1" label="异常信息：">{{ form.errorMsg }}</el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialog.visible = false">关 闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Operlog" lang="ts">
import { list} from '@/api/monitor/operlog';
import { OperLogForm, OperLogQuery, OperLogVO } from '@/api/monitor/operlog/types';
import { List } from 'vxe-table';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { sys_oper_type, sys_common_status } = toRefs<any>(proxy?.useDict('sys_oper_type', 'sys_common_status'));

const operlogList = ref<OperLogVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<number | string>>([]);
const multiple = ref(true);
const total = ref(0);
const dateRange = ref<[DateModelType, DateModelType]>(['', '']);
const defaultSort = ref<any>({ prop: 'create_time', order: 'desc' });

const operLogTableRef = ref<ElTableInstance>();
const queryFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});
const data = reactive<PageData<OperLogForm, OperLogQuery>>({
  form: {
    title: '',
    nickName: '',
    operIp: '',
    moduleName: '',
    status: 0,
    createTime: ''
  },
  queryParams: {
    page: 1,
    size: 10,
    operIp: '',
    moduleName: '',
    nickName: '',
    status: 0,
    sort: defaultSort.value.prop,
    order: defaultSort.value.order
  },
  rules: {}
});

const { queryParams, form } = toRefs(data);

/** 查询登录日志 */
const getList = async () => {
  loading.value = true;
  const res = await list(proxy?.addDateRange(queryParams.value, dateRange.value));
  operlogList.value = res.data.rows;
  total.value = parseInt(res.data.total);
  loading.value = false;
};
/** 操作日志类型字典翻译 */
const typeFormat = (row: OperLogForm) => {
  return proxy?.selectDictLabel(sys_oper_type.value, row.businessType);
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
  queryParams.value.page = 1;
  operLogTableRef.value?.sort(defaultSort.value.prop, defaultSort.value.order);
};

/** 排序触发事件 */
const handleSortChange = (column: any) => {
  var sortName = column.prop;
  if(sortName == 'operName'){
    sortName = 'oper_name';
  }else if(sortName == 'createTime'){
    sortName = 'create_time';
  }
  var orderName = column.order;
  if(orderName == 'ascending'){
    orderName = 'asc';
  }else if(orderName == 'descending'){
    orderName = 'desc';
  }
  queryParams.value.sort = sortName;
  queryParams.value.order = orderName;
  getList();
};
const router = useRouter();
/** 详细按钮操作 */
const handleView = (row: OperLogVO) => {
  const id = row.id;
   router.push('/monitor/auditlog/list/'+id);
};


/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'system/log/export/oper',
    {
      ...queryParams.value
    },
    `config_${new Date().getTime()}.xlsx`
  );
};
//0其它 1新增 2修改3删除 4授权 5导出 6导入 7登录 8退出
const formatBusinessType =  (row) => {
  if(row.businessType == 0){
      return '其它';
  }else if(row.businessType == 1){
    return '新增';
  }else if(row.businessType == 2){
    return '修改';
  }else if(row.businessType == 3){
    return '删除';
  }else if(row.businessType == 4){
    return '授权';
  }else if(row.businessType == 5){
    return '导出';
  }else if(row.businessType == 6){
    return '导入';
  }else if(row.businessType == 7){
    return '登录';
  }else if(row.businessType == 1){
    return '退出';
  }
   
}


onMounted(() => {
  getList();
});
</script>
