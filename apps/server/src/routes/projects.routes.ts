import { Router } from "express";
import fs from "node:fs";
import path from "node:path";
import { listCapabilities } from "../capabilities/registry";
import { CapabilityExecutionError, validateCapabilityInput } from "../capabilities/executor";
import { requireAuth } from "../middleware/auth.middleware";
import { requireActiveIIAEntitlement } from "../middleware/entitlement.middleware";
import {
  createProject,listProjects,getProject,updateProject,listProjectContext,createProjectContext,updateProjectContext,deleteProjectContext,createArtifact,getArtifact,verifyArtifact,createJob,getJob,listJobs,approveJob,
} from "../data/architecture.runtime";

const router=Router();
router.use(requireAuth);

function userId(req:any){return req.user?.id as string|undefined;}
function workspaceId(req:any){return typeof req.body?.workspaceId==="string" ? req.body.workspaceId : typeof req.query.workspaceId==="string" ? req.query.workspaceId : undefined;}

router.post("/",(req,res)=>{
  const uid=userId(req); const wid=workspaceId(req);
  if(!uid||!wid) return res.status(400).json({message:"workspaceId is required."});
  if(typeof req.body?.name!=="string"||!req.body.name.trim()||typeof req.body?.projectType!=="string"||typeof req.body?.discipline!=="string")
    return res.status(400).json({message:"name, projectType and discipline are required."});
  try{return res.status(201).json(createProject({userId:uid,workspaceId:wid,name:req.body.name,projectType:req.body.projectType,discipline:req.body.discipline,jurisdiction:req.body.jurisdiction,standard:req.body.standard,assumptions:req.body.assumptions}));}
  catch(e){return res.status(403).json({message:e instanceof Error?e.message:"Project creation failed."});}
});

router.get("/",(req,res)=>{
  const uid=userId(req); const wid=workspaceId(req);
  if(!uid||!wid)return res.status(400).json({message:"workspaceId is required."});
  try{return res.json(listProjects(uid,wid));}catch(e){return res.status(403).json({message:e instanceof Error?e.message:"Access denied."});}
});

router.get("/jobs/list",(req,res)=>{
  const uid=userId(req);const wid=workspaceId(req);if(!uid||!wid)return res.status(400).json({message:"workspaceId is required."});
  try{return res.json(listJobs(uid,wid));}catch(e){return res.status(403).json({message:e instanceof Error?e.message:"Access denied."});}
});

router.get("/jobs/:jobId",(req,res)=>{
  const uid=userId(req);if(!uid)return res.status(401).json({message:"Unauthorized"});
  const job=getJob(req.params.jobId,uid);return job?res.json(job):res.status(404).json({message:"Job not found."});
});

router.get("/artifacts/:artifactId",(req,res)=>{
  const uid=userId(req);if(!uid)return res.status(401).json({message:"Unauthorized"});
  const artifact=getArtifact(req.params.artifactId,uid);
  if(!artifact)return res.status(404).json({message:"Artifact not found."});
  const {storage_path: _storagePath,...safeArtifact}=artifact;
  return res.json(safeArtifact);
});

router.get("/artifacts/:artifactId/download",(req,res)=>{
  const uid=userId(req);if(!uid)return res.status(401).json({message:"Unauthorized"});
  const artifact=getArtifact(req.params.artifactId,uid);
  if(!artifact || typeof artifact.storage_path!=="string")return res.status(404).json({message:"Artifact file not found."});
  if (artifact.verification_status !== "verified") {
    return res.status(409).json({message:"Artifact is not verified and cannot be downloaded."});
  }
  const root=path.resolve(process.env.UPLOADS_DIR || path.join(process.cwd(),"uploads"));
  const file=path.resolve(artifact.storage_path);
  if(file!==root && !file.startsWith(root + path.sep))return res.status(403).json({message:"Artifact storage path is invalid."});
  if(!fs.existsSync(file))return res.status(404).json({message:"Artifact file not found."});
  // Resolve symlinks before sending: a path lexically inside uploads must not
  // be able to point outside the uploads root.
  const realRoot=fs.realpathSync(root);
  const realFile=fs.realpathSync(file);
  if(realFile!==realRoot && !realFile.startsWith(realRoot + path.sep))return res.status(403).json({message:"Artifact storage path is invalid."});
  return res.download(realFile,artifact.name);
});

router.get("/:id/context",(req,res)=>{
  const uid=userId(req); if(!uid)return res.status(401).json({message:"Unauthorized"});
  try{return res.json(listProjectContext(req.params.id,uid));}catch(e){return res.status(403).json({message:e instanceof Error?e.message:"Access denied."});}
});

router.post("/:id/context",(req,res)=>{
  const uid=userId(req); if(!uid)return res.status(401).json({message:"Unauthorized"});
  const kind=req.body?.kind;
  if(!["note","instruction","requirement","decision","memory"].includes(kind))return res.status(400).json({message:"kind must be note, instruction, requirement, decision or memory."});
  if(typeof req.body?.title!=="string"||typeof req.body?.content!=="string")return res.status(400).json({message:"title and content are required."});
  try{return res.status(201).json(createProjectContext({projectId:req.params.id,userId:uid,kind,title:req.body.title,content:req.body.content}));}
  catch(e){return res.status(400).json({message:e instanceof Error?e.message:"Context creation failed."});}
});

router.patch("/:id/context/:contextId",(req,res)=>{
  const uid=userId(req); if(!uid)return res.status(401).json({message:"Unauthorized"});
  try{return res.json(updateProjectContext(req.params.contextId,uid,{title:req.body?.title,content:req.body?.content,kind:req.body?.kind}) || {message:"Context not found."});}
  catch(e){return res.status(400).json({message:e instanceof Error?e.message:"Context update failed."});}
});

router.delete("/:id/context/:contextId",(req,res)=>{
  const uid=userId(req); if(!uid)return res.status(401).json({message:"Unauthorized"});
  try{return deleteProjectContext(req.params.contextId,uid)?res.status(204).end():res.status(404).json({message:"Context not found."});}
  catch(e){return res.status(400).json({message:e instanceof Error?e.message:"Context deletion failed."});}
});

router.get("/:id",(req,res)=>{
  const uid=userId(req); if(!uid)return res.status(401).json({message:"Unauthorized"});
  const item=getProject(req.params.id,uid); return item?res.json(item):res.status(404).json({message:"Project not found."});
});

router.patch("/:id",(req,res)=>{
  const uid=userId(req);if(!uid)return res.status(401).json({message:"Unauthorized"});
  const body=req.body||{};
  const input={
    ...(typeof body.name==="string"?{name:body.name}:{}),
    ...(typeof body.projectType==="string"?{projectType:body.projectType}:{}),
    ...(typeof body.discipline==="string"?{discipline:body.discipline}:{}),
    ...(typeof body.jurisdiction==="string"?{jurisdiction:body.jurisdiction}:{}),
    ...(typeof body.standard==="string"?{standard:body.standard}:{}),
    ...(Array.isArray(body.assumptions)?{assumptions:body.assumptions}:{}),
    ...(typeof body.status==="string" && ["draft","active","review","archived"].includes(body.status)?{status:body.status}:{}),
  };
  if(Object.prototype.hasOwnProperty.call(body,"acceptanceStatus") || body.status==="accepted"){
    return res.status(400).json({message:"Acceptance state is server-controlled and requires verification/approval."});
  }
  try{const item=updateProject(req.params.id,uid,input);return item?res.json(item):res.status(404).json({message:"Project not found."});}
  catch(e){return res.status(400).json({message:e instanceof Error?e.message:"Project update failed."});}
});

router.post("/:id/jobs",(req,res)=>{
  const uid=userId(req);if(!uid)return res.status(401).json({message:"Unauthorized"});
  const p=getProject(req.params.id,uid);if(!p)return res.status(404).json({message:"Project not found."});
  if(typeof req.body?.capabilityId!=="string"||!req.body.capabilityId.trim())return res.status(400).json({message:"capabilityId is required."});
  const capability=listCapabilities().find(item=>item.id===req.body.capabilityId);
  if(!capability || capability.status==="planned") return res.status(404).json({message:"Capability is not executable."});
  let normalizedInput;
  try {
    normalizedInput = validateCapabilityInput(req.body.input);
  } catch (error) {
    if (error instanceof CapabilityExecutionError) return res.status(error.status).json({message:error.message});
    return res.status(400).json({message:"Capability input is invalid."});
  }
  const create = () => {
    try {
      return res.status(202).json(createJob({userId:uid,workspaceId:p.workspace_id,projectId:p.id,capabilityId:req.body.capabilityId,input:normalizedInput,maxAttempts:req.body.maxAttempts,requiresApproval:capability.humanApproval}));
    } catch(e) {
      return res.status(400).json({message:e instanceof Error?e.message:"Job creation failed."});
    }
  };
  if (capability.requiresActiveEntitlement) {
    return requireActiveIIAEntitlement(req, res, create);
  }
  return create();
});

router.post("/jobs/:jobId/approval",(req,res)=>{
  const uid=userId(req);if(!uid)return res.status(401).json({message:"Unauthorized"});
  if(typeof req.body?.approved!=="boolean")return res.status(400).json({message:"approved must be a boolean."});
  try{const job=approveJob(req.params.jobId,uid,req.body.approved);return job?res.json(job):res.status(404).json({message:"Job not found."});}
  catch(e){return res.status(409).json({message:e instanceof Error?e.message:"Approval failed."});}
});

router.post("/:id/artifacts",(req,res)=>{
  const uid=userId(req);if(!uid)return res.status(401).json({message:"Unauthorized"});
  const p=getProject(req.params.id,uid);if(!p)return res.status(404).json({message:"Project not found."});
  if(typeof req.body?.name!=="string"||typeof req.body?.kind!=="string"||typeof req.body?.mimeType!=="string")
    return res.status(400).json({message:"name, kind and mimeType are required."});
  const artifactInput={
    userId:uid,
    workspaceId:p.workspace_id,
    projectId:p.id,
    kind:req.body.kind,
    name:req.body.name,
    mimeType:req.body.mimeType,
    sizeBytes:typeof req.body.sizeBytes==="number"?req.body.sizeBytes:undefined,
  };
  try{return res.status(201).json(createArtifact(artifactInput));}
  catch(e){return res.status(400).json({message:e instanceof Error?e.message:"Artifact creation failed."});}
});

export default router;
