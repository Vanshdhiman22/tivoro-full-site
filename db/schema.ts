import {bigint,customType,index,integer,pgSchema,text,uniqueIndex} from 'drizzle-orm/pg-core';

const bytea=customType<{data:Uint8Array;driverData:Uint8Array}>({dataType:()=> 'bytea'});
const tivoro=pgSchema('Tivoro');

export const enquiries=tivoro.table('enquiries',{
 id:text('id').primaryKey(),submissionId:text('submission_id').notNull(),
 name:text('name').notNull(),business:text('business').notNull(),email:text('email').notNull(),
 service:text('service').notNull(),message:text('message').notNull(),status:text('status').notNull(),
 createdAt:text('created_at').notNull(),updatedAt:text('updated_at').notNull(),updatedBy:text('updated_by'),
 payloadHash:text('payload_hash').notNull(),notificationState:text('notification_state').notNull(),notificationError:text('notification_error')
},table=>[uniqueIndex('enquiries_submission_unique').on(table.submissionId),index('enquiries_created_index').on(table.createdAt),index('enquiries_status_index').on(table.status)]);

export const enquiryLimits=tivoro.table('enquiry_limits',{
 key:text('key').primaryKey(),attempts:integer('attempts').notNull(),expiresAt:bigint('expires_at',{mode:'number'}).notNull()
},table=>[index('enquiry_limits_expiry_index').on(table.expiresAt)]);

export const internshipApplications=tivoro.table('internship_applications',{
 id:text('id').primaryKey(),submissionId:text('submission_id').notNull(),name:text('name').notNull(),email:text('email').notNull(),
 phone:text('phone').notNull(),college:text('college').notNull(),education:text('education').notNull(),workMode:text('work_mode').notNull(),
 focus:text('focus').notNull(),portfolio:text('portfolio').notNull(),note:text('note').notNull(),consentAt:text('consent_at').notNull(),
 status:text('status').notNull(),createdAt:text('created_at').notNull(),payloadHash:text('payload_hash').notNull(),
 resumeFilename:text('resume_filename'),resumeMimeType:text('resume_mime_type'),resumeSize:integer('resume_size'),resumeData:bytea('resume_data')
},table=>[uniqueIndex('internship_submission_unique').on(table.submissionId),index('internship_created_index').on(table.createdAt),index('internship_status_index').on(table.status)]);

export const tivoroMigrations=tivoro.table('tivoro_migrations',{
 key:text('key').primaryKey(),completedAt:text('completed_at').notNull(),details:text('details').notNull().default('{}')
});
