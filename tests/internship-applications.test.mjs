import test from 'node:test';
import assert from 'node:assert/strict';
import {validateApplication} from '../server/internship-applications.mjs';

function payload(extra={}){
 return {name:'Sample Applicant',email:'applicant@example.com',phone:'+91 9876543210',college:'Example College',education:'B.Tech, 2nd year',workMode:'remote',focus:'product-development',portfolio:'',note:'I would like to build a useful product and learn from the team.',consent:'on',submissionId:crypto.randomUUID(),fax_number:'',...extra};
}

test('internship form accepts an empty non-autofill honeypot',()=>{
 assert.equal(validateApplication(payload()).name,'Sample Applicant');
});

test('internship form still rejects filled honeypot fields',()=>{
 assert.throws(()=>validateApplication(payload({fax_number:'filled-by-bot'})),error=>error.status===400);
 assert.throws(()=>validateApplication(payload({website:'filled-by-bot'})),error=>error.status===400);
});
