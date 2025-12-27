<template>
  <div class="config-page">
    <el-form
      v-if="!loading"
      ref="configFormRef"
      :rules="rules"
      :model="securityConfig"
      label-width="250px"
      class="security-form"
      style="margin-top: 20px"
    >
      <el-row :gutter="20">
        <el-col :span="16">
          <el-form-item label="最大连续登录失败次数:" prop="maxRetryCount">
            <el-input v-model="securityConfig.maxRetryCount" style="width:340px" placeholder="请输入次数" />
            <div class="form-hint">连续登录失败超过一定次数，则需要锁定；默认5次；0则不锁定</div>
          </el-form-item>
        </el-col>

        <el-col :span="16">
          <el-form-item label="连续登录失败锁定时间:" prop="lockTime">
            <el-input v-model="securityConfig.lockTime" style="width:340px"  placeholder="请输入分钟数" />&nbsp;分钟
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="16">
          <el-form-item label="是否开启登录图片验证码:" prop="captchaCodeFlag">
            <el-switch v-model="securityConfig.captchaCodeFlag" :active-value="true" :inactive-value="false"></el-switch>
          </el-form-item>
        </el-col>

        <el-col :span="16">
          <el-form-item label="登录图片验证码过期时间:" prop="captchaExpirationTime">
            <el-input v-model="securityConfig.captchaExpirationTime" style="width:340px" placeholder="请输入分钟数" />&nbsp;分钟
          </el-form-item>
        </el-col>
      </el-row>

       <el-row :gutter="20">
        <el-col :span="20">
      <div style="display: flex; align-items: center; padding: 0;">
          <el-form-item label="登录验证码连续访问限制:"  prop="captchaRateLimiterTime" >
            <el-input v-model="securityConfig.captchaRateLimiterTime" style="width:50px" />&nbsp; 秒
          </el-form-item>
           <el-form-item prop="captchaRateLimiterCount"  style="margin-left:-230px" >
            <el-input v-model="securityConfig.captchaRateLimiterCount" style="width:50px" />&nbsp; 次
          </el-form-item>
    </div>
        </el-col>
        <el-col :span="20">
          <el-form-item label="开启密码复杂度:" prop="passwordComplexityEnabled">
            <el-switch v-model="securityConfig.passwordComplexityEnabled" :active-value="true" :inactive-value="false"></el-switch>
            <div class="form-hint">密码长度为8-20位且必须包含字母、数字、特殊符号（如：@#$%^&*()_+-=）等三种字符</div>
          </el-form-item>
        </el-col>
      </el-row>

       <el-row :gutter="20">
        <el-col :span="16">
          <el-form-item label="定期修改密码时间间隔:" prop="passwordChangeIntervalTime">
            <el-input v-model="securityConfig.passwordChangeIntervalTime" style="width:340px" />&nbsp;月
              <div class="form-hint">定期修改密码时间间隔，默认3个月，0则不需要定期修改</div>
          </el-form-item>
        </el-col>

        <el-col :span="16">
          <el-form-item label="是否定时清理操作日志:" prop="cleaned">
            <el-switch v-model="securityConfig.cleaned" :active-value="true" :inactive-value="false"></el-switch>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="16">
          <el-form-item label="是否开启审计日志:" prop="auditEnabled">
            <el-switch v-model="securityConfig.auditEnabled" :active-value="true" :inactive-value="false"></el-switch>
          </el-form-item>
        </el-col>

        <el-col :span="16">
          <el-form-item label="是否启用文件安全检测:" prop="fileDetectEnabled">
            <el-switch v-model="securityConfig.fileDetectEnabled"></el-switch>
          </el-form-item>
        </el-col>
      </el-row>

       <el-row :gutter="20">
        <el-col :span="16">
          <el-form-item label="上传文件大小限制:" prop="maxFileSize">
            <el-input v-model="securityConfig.maxFileSize" style="width:340px"/>&nbsp;兆
             <div class="form-hint">上传文件大小限制，默认 50 mb</div>
          </el-form-item>
        </el-col>
      </el-row>
       <br/>
       <el-row :gutter="20">
        <el-col :span="12">
  </el-col>
        <el-col :span="12">
          <el-button type="primary" @click="submitForm">保存配置</el-button>&nbsp;&nbsp;
          <el-button @click="resetForm" >恢复默认配置</el-button>
        </el-col>
      </el-row>
        <br/>
        <br/>
    </el-form>
  </div>
</template>

<script setup name="Security" lang="ts">
import api from '@/api/system/security';
import { SecurityConfigVO } from '@/api/system/security/types';
const loading = ref(true);
const configFormRef = ref<ElFormInstance>();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const securityConfig = ref<SecurityConfigVO>();
const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const data = reactive({
  rules: {
    maxRetryCount: [{ required: true, message: '最大连续登录失败次数不能为空', trigger: 'blur' }],
    lockTime: [{ required: true, message: '连续登录失败锁定时间不能为空', trigger: 'blur' }],
    captchaExpirationTime: [{ required: true, message: '登录图片验证码过期时间不能为空', trigger: 'blur' }],
    captchaRateLimiterTime: [{ required: true, message: '登录验证码连续访问限制时间不能为空', trigger: 'blur' }],
    captchaRateLimiterCount: [{ required: true, message: '登录验证码连续访问限制次数不能为空', trigger: 'blur' }],
    passwordChangeIntervalTime: [{ required: true, message: '定期修改密码时间间隔不能为空', trigger: 'blur' }],
    maxFileSize: [{ required: true, message: '上传文件大小限制不能为空', trigger: 'blur' }],
  }
});

const { rules } = toRefs(data);

/** 查询用户列表 */
const getOne = async () => {
  loading.value = true;
  const res = await api.getSecurityConfig();
  loading.value = false;
  securityConfig.value = res.data;
};

/** 提交按钮 */
const submitForm = () => {
 configFormRef.value?.validate(async (valid: boolean) => {
  if (valid) {
      await api.updateSecurityConfig(securityConfig.value);
      proxy?.$modal.msgSuccess('操作成功');
      dialog.visible = false;
      await getOne();
    }
  });
};

const resetForm = async () => {
  await api.resetSecurityConfig();
  proxy?.$modal.msgSuccess('操作成功');
  dialog.visible = false;
  await getOne();
};

onMounted(() => {
  getOne(); // 初始化列表数据
});
</script>

<style scoped>
.config-page {
  padding: 20px;
}
.security-form {
  max-width: 1000px;
}
.form-hint {
  margin-top: 5px;
  color: #999999;
  font-size: 14px;
}
</style>
<style lang="scss" scoped></style>
