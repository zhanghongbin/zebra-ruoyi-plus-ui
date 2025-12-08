<template>


  <div  class="mb-[10px]" style="margin-left: 8px;margin-top: 8px;" >
    <el-card >
     <br/>
     <div style="margin-left: 80px;">
    <el-form  v-if="!loading" :model="securityConfig">
 
<el-form-item label="最大连续登录失败次数:" >
      <el-col :span="2">
 <el-input  v-model="securityConfig.maxRetryCount" placeholder="请输入分钟数" />
      </el-col>
       &nbsp;&nbsp;&nbsp;&nbsp;连续登录失败超过一定次数，则需要锁定；默认5次；0则不锁定
    </el-form-item>

     <el-form-item label="连续登录失败锁定分钟:" >
      <el-col :span="2">
 <el-input  v-model="securityConfig.lockTime" placeholder="请输入分钟数" />
      </el-col>
       &nbsp;&nbsp;&nbsp;&nbsp;连续登录失败锁定的时间；默认30分钟，0则不锁定
    </el-form-item>


    <el-form-item label="是否开启登录图片验证码:" >
      <el-col :span="2">
     <el-switch v-model="securityConfig.captchaCodeFlag" :active-value="true" :inactive-value="false" ></el-switch>
      </el-col>
    </el-form-item>

    <el-form-item label="登录验证码过期时间:" >
      <el-col :span="2">
 <el-input  v-model="securityConfig.captchaExpirationTime" placeholder="请输入分钟数" />
      </el-col>
    </el-form-item>
    <el-form-item label="登录验证码连续访问限制时间及次数:" >
      <el-col :span="2">
 <el-input  v-model="securityConfig.captchaRateLimiterTime" placeholder="请输入秒数" />
      </el-col>
      &nbsp; 秒 &nbsp;  &nbsp;
      <el-col :span="2">
 <el-input  v-model="securityConfig.captchaRateLimiterCount" placeholder="请输入次数" />
      </el-col>
       &nbsp; 次
    </el-form-item>
    
    <el-form-item label="开启密码复杂度:">
       <el-col :span="2">
     <el-switch v-model="securityConfig.passwordComplexityEnabled" :active-value="true" :inactive-value="false" ></el-switch>
      </el-col>
      密码长度为8-20位且必须包含字母、数字、特殊符号（如：@#$%^&*()_+-=）等三种字符
    </el-form-item>

<el-form-item label="定期修改密码时间间隔:" >
      <el-col :span="2">
       <el-input  v-model="securityConfig.passwordChangeIntervalTime"  />
      </el-col>
      &nbsp;月&nbsp;&nbsp;&nbsp;定期修改密码时间间隔，默认3个月，0则不需要定期修改
    </el-form-item>


     <el-form-item label="是否定时清理操作日志:" >
        <el-col :span="2">
     <el-switch v-model="securityConfig.cleaned" :active-value="true" :inactive-value="false" ></el-switch>
      </el-col>
    </el-form-item>

      <el-form-item label="是否开启审计日志:" >
        <el-col :span="2">
     <el-switch v-model="securityConfig.auditEnabled" :active-value="true" :inactive-value="false" ></el-switch>
      </el-col>
    </el-form-item>

    <el-form-item label="文件安全检测:" >
        <el-col :span="2">
     <el-switch v-model="securityConfig.fileDetectEnabled"  ></el-switch>
      </el-col>
      对文件类型、恶意文件进行检测
    </el-form-item>
    <el-form-item label="上传文件大小限制:" >
      <el-col :span="2">
 <el-input  v-model="securityConfig.maxFileSize"  />
      </el-col>
      &nbsp;兆&nbsp;&nbsp;&nbsp;上传文件大小限制，默认 50 mb
    </el-form-item>

    </el-form>
       <div style="margin-left: 130px;">
          <el-button type="primary" @click="submitForm">保存配置</el-button>
          <el-button @click="cancel">恢复默认配置</el-button>
        </div>
    </div>

    </el-card>
    
  </div>

</template>

<script setup name="User" lang="ts">
import api from '@/api/system/security';
import {SecurityConfigVO } from '@/api/system/security/types';
import { to } from 'await-to-js';

const loading = ref(true);
const securityConfig = ref<SecurityConfigVO>();


const userFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});
// const handleStatusChange = async (row: boolean) => {
//   let text = row === true ? '启用' : '停用';
//   try {
//     await proxy?.$modal.confirm('确认要"' + text + '""' + row.userName + '"用户吗?');
//     await api.changeUserStatus(row.userId, row.status);
//     proxy?.$modal.msgSuccess(text + '成功');
//   } catch (err) {
//     row.status = row.status === 0 ? 1 : 0;
//   }
// };

// const initData: PageData<UserForm, UserQuery> = {
//   form: { ...initFormData },
//   queryParams: {
//     page: 1,
//     size: 10,
//     userName: '',
//     phonenumber: '',
//     status: 0,
//     deptId: '',
//     roleId: ''
//   },
//   rules: {
//     userName: [
//       { required: true, message: '用户名称不能为空', trigger: 'blur' },
//       {
//         min: 2,
//         max: 20,
//         message: '用户名称长度必须介于 2 和 20 之间',
//         trigger: 'blur'
//       }
//     ],
//     nickName: [{ required: true, message: '用户昵称不能为空', trigger: 'blur' }],
//     password: [
//       { required: true, message: '用户密码不能为空', trigger: 'blur' },
//       {
//         min: 5,
//         max: 20,
//         message: '用户密码长度必须介于 5 和 20 之间',
//         trigger: 'blur'
//       },
//       { pattern: /^[^<>"'|\\]+$/, message: '不能包含非法字符：< > " \' \\\ |', trigger: 'blur' }
//     ],
//     email: [
//       {
//         type: 'email',
//         message: '请输入正确的邮箱地址',
//         trigger: ['blur', 'change']
//       }
//     ],
//     phonenumber: [
//       {
//         pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
//         message: '请输入正确的手机号码',
//         trigger: 'blur'
//       }
//     ],
//     roleIds: [{ required: true, message: '用户角色不能为空', trigger: 'blur' }]
//   }
// };
// const data = reactive<PageData<UserForm, UserQuery>>(initData);

// const { queryParams, form, rules } = toRefs<PageData<UserForm, UserQuery>>(data);


/** 查询用户列表 */
const getList = async () => {
  loading.value = true;
  const res = await api.getSecurityConfig();
  loading.value = false;
  securityConfig.value = res.data;
};


/** 提交按钮 */
// const submitForm = () => {
//   userFormRef.value?.validate(async (valid: boolean) => {
//     if (valid) {
//       form.value.userId ? await api.updateUser(form.value) : await api.addUser(form.value);
//       proxy?.$modal.msgSuccess('操作成功');
//       dialog.visible = false;
//     }
//   });
// };


onMounted(() => {
  getList(); // 初始化列表数据
});

</script>

<style lang="scss" scoped></style>
