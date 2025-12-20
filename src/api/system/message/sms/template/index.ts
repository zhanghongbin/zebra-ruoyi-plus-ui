import request from '@/utils/request';
import { MessageSmsTemplateQuery, MessageSmsTemplateVO, MessageSmsTemplateForm, MessageSmsSendForm } from './types';
import { AxiosPromise } from 'axios';
// 查询公告列表
export function listTemplate(query: MessageSmsTemplateQuery): AxiosPromise<MessageSmsTemplateVO[]> {
  return request({
    url: '/message/sms/template/list',
    method: 'get',
    params: query
  });
}

export function getInfo(id: number): AxiosPromise<MessageSmsTemplateVO> {
  return request({
    url: '/message/sms/template/' + id,
    method: 'get'
  });
}

export function addTemplate(data: MessageSmsTemplateForm) {
  return request({
    url: '/message/sms/template/',
    method: 'post',
    data: data
  });
}

export function updateTemplate(data: MessageSmsTemplateForm) {
  return request({
    url: '/message/sms/template',
    method: 'put',
    data: data
  });
}

export function delTemplate(id: number | Array<number>) {
  return request({
    url: '/message/sms/template/' + id,
    method: 'delete'
  });
}

export function changeStatus(data: MessageSmsTemplateForm) {
  return request({
    url: '/message/sms/template/changeStatus',
    method: 'put',
    data: data
  });
}

export function send(data: MessageSmsSendForm) {
  return request({
    url: '/message/sms/template/send',
    method: 'post',
    data: data
  });
}
