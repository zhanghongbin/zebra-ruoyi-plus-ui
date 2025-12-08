
import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { SecurityConfigVO} from './types';


/**
 * 获取安全配置信息详情
 */
export const getSecurityConfig = (): AxiosPromise<SecurityConfigVO> => {
  return request({
    url: '/system/security/config',
    method: 'get'
  });
};



/**
 * 修改安全配置
 */
export const updateSecurityConfig = (data: SecurityConfigVO) => {
  return request({
    url: '/system/security/config',
    method: 'put',
    data: data
  });
};


/**
 * 重置安全配置
 */
export const resetSecurityConfig = () => {

  return request({
    url: '/system/security/config/reset',
    method: 'put'
  });
};


export default {
  getSecurityConfig,
  updateSecurityConfig,
  resetSecurityConfig
};
