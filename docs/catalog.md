# Disease catalog

Version 1.0.0 covers **555 phenotypes** with **601 definitions** in **19 categories**.

Use `pheno_get("copd")` to compare definitions or `pheno_get("curated_copd")` to retrieve one. [Query examples](../examples/query.R) · [Guide](guide.md)

| Category | Category ID | Phenotypes | Definitions |
|---|---|---:|---:|
| [Benign neoplasms and carcinoma in situ](#benign-neoplasms-and-carcinoma-in-situ) | `benign_in_situ` | 17 | 17 |
| [Cancer and related neoplastic conditions](#cancer-and-related-neoplastic-conditions) | `cancer` | 49 | 55 |
| [Cardiovascular](#cardiovascular) | `cardiovascular` | 54 | 65 |
| [Digestive](#digestive) | `digestive` | 51 | 54 |
| [Ear and mastoid process](#ear-and-mastoid-process) | `ear` | 4 | 5 |
| [Endocrine and metabolic](#endocrine-and-metabolic) | `endocrine_metabolic` | 58 | 61 |
| [Eye and adnexa](#eye-and-adnexa) | `eye` | 30 | 33 |
| [Genitourinary](#genitourinary) | `genitourinary` | 37 | 38 |
| [Haematological and immunological](#haematological-and-immunological) | `haematology_immunology` | 24 | 24 |
| [Infections](#infections) | `infections` | 27 | 27 |
| [Mental and behavioural](#mental-and-behavioural) | `mental_behavioural` | 27 | 30 |
| [Musculoskeletal](#musculoskeletal) | `musculoskeletal` | 51 | 53 |
| [Neurological](#neurological) | `neurological` | 34 | 41 |
| [Perinatal and congenital](#perinatal-and-congenital) | `perinatal_congenital` | 12 | 12 |
| [Pregnancy, childbirth and the puerperium](#pregnancy-childbirth-and-the-puerperium) | `pregnancy` | 18 | 18 |
| [Renal](#renal) | `renal` | 6 | 8 |
| [Respiratory](#respiratory) | `respiratory` | 20 | 24 |
| [Skin and subcutaneous tissue](#skin-and-subcutaneous-tissue) | `dermatology` | 35 | 35 |
| [Symptoms and signs](#symptoms-and-signs) | `symptoms_signs` | 1 | 1 |

## Benign neoplasms and carcinoma in situ

`pheno_search(category = "benign_in_situ")`

| Phenotype | Phenotype ID | Definition IDs by source |
|---|---|---|
| Benign lipomatous neoplasm | `benign_lipomatous_neoplasm` | Literature · `curated_pu_sd6_cd2_benign_lipomatous` |
| Benign lipomatous neoplasm of skin and subcutaneous tissue of limbs | `lipoma_limb_skin` | Literature · `curated_pu_sd6_cd2_benign_lipo_skin_limbs` |
| Benign lipomatous neoplasm of skin and subcutaneous tissue of trunk | `lipoma_trunk_skin` | Literature · `curated_pu_sd6_cd2_benign_lipo_skin_trunk` |
| Benign lipomatous neoplasm of spermatic cord | `lipoma_spermatic_cord` | Literature · `curated_pu_sd6_cd2_benign_lipo_spermatic` |
| Benign neoplasm and polyp of uterus | `benign_uterus` | Pomegranate · `pomegranate_benign_uterus` |
| Benign neoplasm of brain and other parts of central nervous system | `benign_brain` | Pomegranate · `pomegranate_benign_brain` |
| Benign neoplasm of breast | `benign_neoplasm_of_breast` | Literature · `curated_pu_sd7_cd2_benign_breast` |
| Benign neoplasm of colon, rectum, anus and anal canal | `benign_colon` | Pomegranate · `pomegranate_benign_colon` |
| Benign neoplasm of ovary | `benign_ovary` | Pomegranate · `pomegranate_benign_ovary` |
| Benign neoplasm of stomach and duodenum | `benign_stomach` | Pomegranate · `pomegranate_benign_stomach` |
| Carcinoma in situ of the cervix | `cin_cervical` | Pomegranate · `pomegranate_cin_cervical` |
| Haemangioma, any site | `haemangioma` | Pomegranate · `pomegranate_haemangioma` |
| Leiomyoma of uterus | `leiomyoma` | Pomegranate · `pomegranate_leiomyoma` |
| Melanocytic naevi | `melanocytic_naevi` | Literature · `curated_pu_sd6_cd2_benign_melanocytic` |
| Melanocytic naevi of other and unspecified parts of face | `melanocytic_naevi_other_face` | Literature · `curated_pu_sd7_cd2_benign_melanocytic_face` |
| Melanocytic naevi of trunk | `melanocytic_naevi_trunk` | Literature · `curated_pu_sd6_cd2_benign_melanocytic_trunk` |
| Other benign neoplasms of skin | `other_benign_neoplasms_of_skin` | Literature · `curated_pu_sd6_cd2_benign_skin` |

[Back to categories](#disease-catalog)

## Cancer and related neoplastic conditions

`pheno_search(category = "cancer")`

| Phenotype | Phenotype ID | Definition IDs by source |
|---|---|---|
| Breast cancer | `breast_cancer` | Curated · `curated_breast_cancer` |
| Cancer of the corpus uteri | `uterus_cancer` | Curated · `curated_uterus_cancer` |
| Colon cancer | `colon_cancer` | Curated · `curated_colon_cancer` |
| Colorectal cancer | `colorectal_cancer` | Curated · `curated_colorectal_cancer` |
| Hodgkin lymphoma | `hodgkins` | Pomegranate · `pomegranate_hodgkins` |
| Leukaemia | `leukaemia` | Pomegranate · `pomegranate_leukaemia` |
| Lung cancer | `lung_cancer` | Curated · `curated_lung_cancer` |
| Melanoma | `melanoma` | Curated · `curated_melanoma`<br>Pomegranate · `pomegranate_pri_melanoma` |
| Monoclonal gammopathy of undetermined significance | `mgus` | Pomegranate · `pomegranate_mgus` |
| Multiple myeloma and malignant plasma cell neoplasms | `plasmacell` | Pomegranate · `pomegranate_plasmacell` |
| Myelodysplastic syndromes | `mds` | Pomegranate · `pomegranate_mds` |
| Non-Hodgkin lymphoma | `nhl` | Pomegranate · `pomegranate_nhl` |
| Non-melanoma skin cancer | `non_melanoma_skin_cancer` | Curated · `curated_non_melanoma_skin_cancer`<br>Pomegranate · `pomegranate_pri_skin` |
| Oesophageal cancer | `oesophageal_cancer` | Curated · `curated_oesophageal_cancer`<br>Pomegranate · `pomegranate_pri_oesoph` |
| Ovarian cancer | `ovarian_cancer` | Curated · `curated_ovarian_cancer`<br>Pomegranate · `pomegranate_pri_ovarian` |
| Polycythaemia vera | `pcv` | Pomegranate · `pomegranate_pcv` |
| Primary breast cancer or carcinoma in situ | `pri_breast` | Pomegranate · `pomegranate_pri_breast` |
| Primary malignancies of multiple independent sites | `pri_multindep` | Pomegranate · `pomegranate_pri_multindep` |
| Primary malignancy of bone and articular cartilage | `pri_bone` | Pomegranate · `pomegranate_pri_bone` |
| Primary malignancy of other organs | `pri_other` | Pomegranate · `pomegranate_pri_other` |
| Primary malignancy of the adrenal gland | `pri_adrenal` | Pomegranate · `pomegranate_pri_adrenal` |
| Primary malignancy of the biliary tract | `pri_biliary` | Pomegranate · `pomegranate_pri_biliary` |
| Primary malignancy of the bladder | `pri_bladder` | Pomegranate · `pomegranate_pri_bladder` |
| Primary malignancy of the central nervous system, selected endocrine sites or paraganglia | `pri_brain` | Pomegranate · `pomegranate_pri_brain` |
| Primary malignancy of the cervix | `pri_cervical` | Pomegranate · `pomegranate_pri_cervical` |
| Primary malignancy of the colorectum and anus | `pri_bowel` | Pomegranate · `pomegranate_pri_bowel` |
| Primary malignancy of the kidney and ureter | `pri_kidney` | Pomegranate · `pomegranate_pri_kidney` |
| Primary malignancy of the lip, oral cavity, salivary glands or pharynx | `pri_oroph` | Pomegranate · `pomegranate_pri_oroph` |
| Primary malignancy of the liver | `pri_liver` | Pomegranate · `pomegranate_pri_liver` |
| Primary malignancy of the lung and trachea | `pri_lung` | Pomegranate · `pomegranate_pri_lung` |
| Primary malignancy of the pancreas | `pri_pancr` | Pomegranate · `pomegranate_pri_pancr` |
| Primary malignancy of the testis | `pri_testis` | Pomegranate · `pomegranate_pri_testis` |
| Primary malignancy of the thyroid | `pri_thyroid` | Pomegranate · `pomegranate_pri_thyroid` |
| Primary malignancy of the uterus | `pri_uterine` | Pomegranate · `pomegranate_pri_uterine` |
| Primary mesothelioma | `pri_mesothelioma` | Pomegranate · `pomegranate_pri_mesothelioma` |
| Prostate cancer | `prostate_cancer` | Curated · `curated_prostate_cancer`<br>Pomegranate · `pomegranate_pri_prost` |
| Rectal cancer | `rectal_cancer` | Curated · `curated_rectal_cancer` |
| Secondary malignancy of bone | `sec_bone` | Pomegranate · `pomegranate_sec_bone` |
| Secondary malignancy of lymph nodes | `sec_ln` | Pomegranate · `pomegranate_sec_ln` |
| Secondary malignancy of other organs | `sec_other` | Pomegranate · `pomegranate_sec_other` |
| Secondary malignancy of the adrenal gland | `sec_adrenal` | Pomegranate · `pomegranate_sec_adrenal` |
| Secondary malignancy of the bowel | `sec_bowel` | Pomegranate · `pomegranate_sec_bowel` |
| Secondary malignancy of the brain, other central nervous system or intracranial sites | `sec_brain` | Pomegranate · `pomegranate_sec_brain` |
| Secondary malignancy of the liver and intrahepatic bile duct | `sec_liver` | Pomegranate · `pomegranate_sec_liver` |
| Secondary malignancy of the lung | `sec_lung` | Pomegranate · `pomegranate_sec_lung` |
| Secondary malignancy of the pleura | `sec_pleura` | Pomegranate · `pomegranate_sec_pleura` |
| Secondary malignancy of the retroperitoneum and peritoneum | `sec_peritoneum` | Pomegranate · `pomegranate_sec_peritoneum` |
| Selected primary malignancies of lymphoid, haematopoietic and related tissue | `pri_ln` | Pomegranate · `pomegranate_pri_ln` |
| Stomach cancer | `stomach_cancer` | Curated · `curated_stomach_cancer`<br>Pomegranate · `pomegranate_pri_stomach` |

[Back to categories](#disease-catalog)

## Cardiovascular

`pheno_search(category = "cardiovascular")`

| Phenotype | Phenotype ID | Definition IDs by source |
|---|---|---|
| Abdominal aortic aneurysm | `aaa` | Curated · `curated_aaa`<br>Pomegranate · `pomegranate_aaa` |
| Angina pectoris | `angina` | Curated · `curated_angina` |
| Aortic aneurysm and dissection | `aa` | Curated · `curated_aa` |
| Atrial fibrillation and flutter | `atrial_fibrillation` | Curated · `curated_atrial_fibrillation`<br>Pomegranate · `pomegranate_af` |
| Atrioventricular block | `av_block` | Curated · `curated_av_block` |
| Bifascicular block | `bifasc_block` | Pomegranate · `pomegranate_bifasc_block` |
| Cardiac arrhythmia | `arrhythmia` | Curated · `curated_arrhythmia` |
| Cardiovascular disease | `cvd` | Curated · `curated_cvd` |
| Complete atrioventricular block | `av_block_3` | Pomegranate · `pomegranate_av_block_3` |
| Coronary heart disease not otherwise specified | `chd_nos` | Pomegranate · `pomegranate_chd_nos` |
| Dilated cardiomyopathy | `dcm` | Pomegranate · `pomegranate_dcm` |
| First-degree atrioventricular block | `av_block_1` | Pomegranate · `pomegranate_av_block_1` |
| Heart failure | `hf` | Curated · `curated_hf`<br>Pomegranate · `pomegranate_hf` |
| Hypertension | `hypertension` | Curated · `curated_hypertension`<br>Pomegranate · `pomegranate_hypertension` |
| Hypertrophic cardiomyopathy | `hocm` | Pomegranate · `pomegranate_hocm` |
| Intracerebral haemorrhage | `intracerebral_haemorrhage` | Curated · `curated_intracerebral_haemorrhage`<br>Pomegranate · `pomegranate_intracereb_haem` |
| Intraventricular conduction block | `intraventricular_block` | Curated · `curated_intraventricular_block` |
| Ischaemic heart disease | `ihd` | Curated · `curated_ihd` |
| Ischaemic stroke | `ischaemic_stroke` | Curated · `curated_ischaemic_stroke`<br>Pomegranate · `pomegranate_isch_stroke` |
| Left bundle branch block | `lbbb` | Pomegranate · `pomegranate_lbbb` |
| Major adverse cardiovascular events | `mace` | Curated · `curated_mace`<br>Curated · `curated_mace_3p` |
| Multiple valve disease | `mult_valve` | Pomegranate · `pomegranate_mult_valve` |
| Myocardial infarction | `myocardial_infarction` | Curated · `curated_mi`<br>Pomegranate · `pomegranate_myocardial_infarction` |
| Non-ST-elevation myocardial infarction | `nstemi` | Curated · `curated_nstemi` |
| Nonrheumatic aortic valve disorders | `nonrh_aortic` | Pomegranate · `pomegranate_nonrh_aortic` |
| Nonrheumatic mitral valve disorders | `nonrh_mitral` | Pomegranate · `pomegranate_nonrh_mitral` |
| Other cardiomyopathy | `cardiomyo_oth` | Pomegranate · `pomegranate_cardiomyo_oth` |
| Pericardial effusion (noninflammatory) | `pericardial_effusion` | Pomegranate · `pomegranate_pericardial_effusion` |
| Peripheral arterial disease | `peripheral_arterial_disease` | Curated · `curated_pad`<br>Pomegranate · `pomegranate_peripheral_arterial_disease` |
| Primary pulmonary hypertension | `prim_pulm_htn` | Pomegranate · `pomegranate_prim_pulm_htn` |
| Pulmonary embolism | `pe` | Pomegranate · `pomegranate_pe` |
| Raynaud's syndrome | `raynauds` | Pomegranate · `pomegranate_raynauds` |
| Rheumatic valve disease | `rh_valve` | Pomegranate · `pomegranate_rh_valve` |
| Right bundle branch block | `rbbb` | Pomegranate · `pomegranate_rbbb` |
| Second-degree atrioventricular block | `av_block_2` | Pomegranate · `pomegranate_av_block_2` |
| Secondary pulmonary hypertension | `sec_pulm_htn` | Pomegranate · `pomegranate_sec_pulm_htn` |
| Sick sinus syndrome | `sick_sinus` | Pomegranate · `pomegranate_sick_sinus` |
| ST-elevation myocardial infarction | `stemi` | Curated · `curated_stemi` |
| Stable angina | `stable_angina` | Pomegranate · `pomegranate_stable_angina` |
| Stroke | `stroke` | Curated · `curated_stroke` |
| Stroke or transient ischaemic attack | `stroke_tia` | Curated · `curated_stroke_tia` |
| Stroke, not otherwise specified | `stroke_nos` | Pomegranate · `pomegranate_stroke_nos` |
| Subarachnoid haemorrhage | `subarachnoid_haemorrhage` | Curated · `curated_subarachnoid_haemorrhage`<br>Pomegranate · `pomegranate_subarach` |
| Subdural haematoma - nontraumatic | `subdural_haem` | Pomegranate · `pomegranate_subdural_haem` |
| Supraventricular tachycardia | `svt` | Curated · `curated_svt`<br>Pomegranate · `pomegranate_svt` |
| Thoracic aortic aneurysm | `taa` | Curated · `curated_taa` |
| Transient ischaemic attack | `tia` | Pomegranate · `pomegranate_tia` |
| Trifascicular block | `trifasc_block` | Pomegranate · `pomegranate_trifasc_block` |
| Unstable angina | `unstable_angina` | Pomegranate · `pomegranate_unstable_angina` |
| Vascular disease | `vascular_disease` | Curated · `curated_vascular_disease` |
| Venous thromboembolic disease excluding pulmonary embolism | `vte_ex_pe` | Pomegranate · `pomegranate_vte_ex_pe` |
| Venous thromboembolism | `vte` | Curated · `curated_vte` |
| Ventricular arrhythmia | `ventricular_arrhythmia` | Curated · `curated_ventricular_arrhythmia` |
| Ventricular tachycardia | `vt` | Pomegranate · `pomegranate_vt` |

[Back to categories](#disease-catalog)

## Digestive

`pheno_search(category = "digestive")`

| Phenotype | Phenotype ID | Definition IDs by source |
|---|---|---|
| Abdominal hernia | `hernia_abdo` | Pomegranate · `pomegranate_hernia_abdo` |
| Alcoholic liver disease | `liver_alc` | Pomegranate · `pomegranate_liver_alc` |
| Anal fissure | `anal_fissure` | Pomegranate · `pomegranate_anal_fissure` |
| Angiodysplasia of colon | `angiodysplasia_colon` | Pomegranate · `pomegranate_angiodysplasia_colon` |
| Anorectal fistula | `anorectal_fistula` | Pomegranate · `pomegranate_anorectal_fistula` |
| Anorectal prolapse | `anorectal_prolapse` | Pomegranate · `pomegranate_anorectal_prolapse` |
| Appendicitis | `appendicitis` | Pomegranate · `pomegranate_appendicitis` |
| Autoimmune liver disease | `autoimm_liver` | Pomegranate · `pomegranate_autoimm_liver` |
| Barrett's oesophagus | `barretts` | Pomegranate · `pomegranate_barretts` |
| Cholangitis | `cholangitis` | Pomegranate · `pomegranate_cholangitis` |
| Cholecystitis | `cholecystitis` | Pomegranate · `pomegranate_cholecystitis` |
| Cholelithiasis | `cholelithiasis` | Pomegranate · `pomegranate_cholelithiasis` |
| Chronic liver disease | `chronic_liver_disease` | Curated · `curated_chronic_liver_disease` |
| Coeliac disease | `coeliac` | Pomegranate · `pomegranate_coeliac` |
| Constipation | `treated_constipation` | Curated · `curated_treated_constipation` |
| Crohn's disease | `crohns` | Pomegranate · `pomegranate_crohns` |
| Cysts of oral region, not elsewhere classified | `cysts_of_oral_region_not_elsewhere_classified` | Literature · `curated_li_s2_286` |
| Dentofacial anomalies [including malocclusion] | `dentofacial_anomalies_including_malocclusion` | Literature · `curated_li_s2_284` |
| Diaphragmatic hernia | `hernia_diaphragm` | Pomegranate · `pomegranate_hernia_diaphragm` |
| Disease of tongue | `disease_of_tongue` | Curated · `curated_disease_of_tongue` |
| Diseases of pulp and periapical tissues | `diseases_of_pulp_and_periapical_tissues` | Literature · `curated_li_s2_281` |
| Diseases of salivary glands | `diseases_of_salivary_glands` | Literature · `curated_li_s2_288` |
| Diverticular disease | `diverticular_disease` | Curated · `curated_diverticular_disease`<br>Pomegranate · `pomegranate_diverticuli` |
| Dyspepsia | `dyspepsia` | Curated · `curated_dyspepsia` |
| Embedded and impacted teeth | `embedded_and_impacted_teeth` | Curated · `curated_embedded_and_impacted_teeth` |
| Fatty liver | `fatty_liver` | Pomegranate · `pomegranate_fatty_liver` |
| Gastritis and duodenitis | `gastritis_duodenitis` | Pomegranate · `pomegranate_gastritis_duodenitis` |
| Gastro-oesophageal reflux disease | `gord` | Pomegranate · `pomegranate_gord` |
| Gastrointestinal bleeding (haematemesis, melaena or unspecified site) | `gastrointestinal_bleeding` | Curated · `curated_gastrointestinal_bleeding` |
| Gingivitis and periodontal diseases | `gingivitis_and_periodontal_diseases` | Literature · `curated_li_s2_282` |
| Haemorrhoids and perianal venous thrombosis | `haemorrhoids_and_perianal_venous_thrombosis` | Curated · `curated_haemorrhoids_and_perianal_venous_thrombosis` |
| Hepatic failure | `liver_fail` | Pomegranate · `pomegranate_liver_fail` |
| Impacted teeth | `impacted_teeth` | Curated · `curated_impacted_teeth` |
| Inflammatory bowel disease | `inflammatory_bowel_disease` | Curated · `curated_inflammatory_bowel_disease`<br>Pomegranate · `pomegranate_ibd` |
| Irritable bowel syndrome | `irritable_bowel_syndrome` | Curated · `curated_irritable_bowel_syndrome`<br>Pomegranate · `pomegranate_ibs` |
| Liver fibrosis, sclerosis and cirrhosis | `cirrhosis` | Pomegranate · `pomegranate_cirrhosis` |
| Oesophageal varices | `varices` | Pomegranate · `pomegranate_varices` |
| Oesophagitis and oesophageal ulcer | `oesoph_ulc` | Pomegranate · `pomegranate_oesoph_ulc` |
| Other diseases of gallbladder | `other_diseases_of_gallbladder` | Curated · `curated_other_diseases_of_gallbladder` |
| Other diseases of jaws | `other_diseases_of_jaws` | Literature · `curated_li_s2_287` |
| Other diseases of lip and oral mucosa | `other_diseases_of_lip_and_oral_mucosa` | Literature · `curated_li_s2_290` |
| Other disorders of peritoneum | `other_disorders_of_peritoneum` | Literature · `curated_li_s2_325` |
| Other disorders of teeth and supporting structures | `other_disorders_of_teeth_and_supporting_structures` | Literature · `curated_li_s2_285` |
| Other non-infective gastro-enteritis and colitis | `other_non_infective_gastro_enteritis_and_colitis` | Literature · `curated_li_s2_313` |
| Pancreatitis | `pancreatitis` | Pomegranate · `pomegranate_pancreatitis` |
| Peptic ulcer disease | `ulcer_peptic` | Pomegranate · `pomegranate_ulcer_peptic` |
| Peritonitis | `peritonitis` | Pomegranate · `pomegranate_peritonitis` |
| Portal hypertension | `portal_htn` | Pomegranate · `pomegranate_portal_htn` |
| Postprocedural disorders of digestive system, not elsewhere classified | `postprocedural_digestive_disorders` | Curated · `curated_postprocedural_digestive_disorders` |
| Ulcerative colitis | `ulc_colitis` | Pomegranate · `pomegranate_ulc_colitis` |
| Volvulus | `volvulus` | Pomegranate · `pomegranate_volvulus` |

[Back to categories](#disease-catalog)

## Ear and mastoid process

`pheno_search(category = "ear")`

| Phenotype | Phenotype ID | Definition IDs by source |
|---|---|---|
| Hearing loss | `deaf` | Pomegranate · `pomegranate_deaf` |
| Labyrinthitis | `labyrinthitis` | Curated · `curated_labyrinthitis` |
| Ménière's disease | `menieres_disease` | Curated · `curated_menieres_disease`<br>Pomegranate · `pomegranate_meniere` |
| Tinnitus | `tinnitus` | Pomegranate · `pomegranate_tinnitus` |

[Back to categories](#disease-catalog)

## Endocrine and metabolic

`pheno_search(category = "endocrine_metabolic")`

| Phenotype | Phenotype ID | Definition IDs by source |
|---|---|---|
| Acidosis | `acidosis` | Curated · `curated_acidosis` |
| Adrenogenital disorders | `adrenogenital_disorders` | Literature · `curated_li_s2_91` |
| Alkalosis | `alkalosis` | Curated · `curated_alkalosis` |
| Cystic fibrosis | `cf` | Pomegranate · `pomegranate_cf` |
| Diabetes mellitus | `diabetes` | Curated · `curated_diabetes` |
| Diabetes, not otherwise specified | `diabetes_nos` | Pomegranate · `pomegranate_diabetes_nos` |
| Diseases of thymus | `diseases_of_thymus` | Literature · `curated_li_s2_98` |
| Disorders of aromatic amino-acid metabolism | `disorders_of_aromatic_amino_acid_metabolism` | Literature · `curated_li_s2_106` |
| Disorders of branched-chain amino-acid metabolism and fatty-acid metabolism | `branched_chain_amino_acid_and_fatty_acid_disorders` | Literature · `curated_li_s2_107` |
| Disorders of calcium metabolism | `disorders_of_calcium_metabolism` | Curated · `curated_disorders_of_calcium_metabolism` |
| Disorders of glycoprotein metabolism | `disorders_of_glycoprotein_metabolism` | Literature · `curated_li_s2_113` |
| Disorders of glycosaminoglycan metabolism | `disorders_of_glycosaminoglycan_metabolism` | Literature · `curated_li_s2_112` |
| Disorders of iron metabolism | `disorders_of_iron_metabolism` | Curated · `curated_disorders_of_iron_metabolism` |
| Disorders of magnesium metabolism | `disorders_of_magnesium_metabolism` | Curated · `curated_disorders_of_magnesium_metabolism` |
| Disorders of phosphorus metabolism | `disorders_of_phosphorus_metabolism` | Curated · `curated_disorders_of_phosphorus_metabolism` |
| Disorders of plasma-protein metabolism, not elsewhere classified | `plasma_protein_metabolism_nec` | Literature · `curated_pu_sd6_e4_plasmaprot` |
| Disorders of porphyrin and bilirubin metabolism | `disorders_of_porphyrin_and_bilirubin_metabolism` | Literature · `curated_li_s2_116` |
| Disorders of puberty, not elsewhere classified | `disorders_of_puberty_not_elsewhere_classified` | Literature · `curated_li_s2_96` |
| Disorders of purine and pyrimidine metabolism | `disorders_of_purine_and_pyrimidine_metabolism` | Literature · `curated_li_s2_115` |
| Disorders of sphingolipid metabolism and other lipid storage disorders | `sphingolipid_and_other_lipid_storage_disorders` | Literature · `curated_li_s2_111` |
| Fluid overload | `fluid_overload` | Curated · `curated_fluid_overload` |
| Hyperaldosteronism | `hyperaldosteronism` | Literature · `curated_li_s2_92` |
| Hyperglycaemia | `hyperglycaemia` | Curated · `curated_hyperglycaemia` |
| Hyperkalaemia | `hyperkalaemia` | Curated · `curated_hyperkalaemia` |
| Hyperlipidaemia or high cholesterol | `hyperlipidemia` | Curated · `curated_hyperlipidemia` |
| Hyperosmolality and hypernatraemia | `hyperosmolality_and_hypernatraemia` | Curated · `curated_hyperosmolality_and_hypernatraemia` |
| Hyperparathyroidism | `pth` | Pomegranate · `pomegranate_pth` |
| Hyperthyroidism | `hyperthyroid` | Pomegranate · `pomegranate_hyperthyroid` |
| Hypo-osmolality and hyponatraemia | `hypo_osmolality_and_hyponatraemia` | Curated · `curated_hypo_osmolality_and_hyponatraemia` |
| Hypofunction and other disorders of pituitary gland | `hypofunction_and_other_disorders_of_pituitary_gland` | Literature · `curated_li_s2_89` |
| Hypokalaemia | `hypokalaemia` | Curated · `curated_hypokalaemia` |
| Hypoparathyroidism | `hypoparathyroidism` | Literature · `curated_li_s2_86` |
| Hypothyroidism | `hypothyroid` | Pomegranate · `pomegranate_hypothyroid` |
| Hypothyroidism, hyperthyroidism or selected forms of thyroiditis | `thyroid` | Pomegranate · `pomegranate_thyroid` |
| Iron deficiency | `iron_deficiency` | Curated · `curated_iron_deficiency` |
| Lactose intolerance | `lactose_intolerance` | Curated · `curated_lactose_intolerance` |
| Localised adiposity and other hyperalimentation (E65, E67) | `localised_adiposity_and_other_hyperalimentation` | Literature · `curated_li_s2_103` |
| Nondiabetic hypoglycaemic coma | `nondiabetic_hypoglycaemic_coma` | Literature · `curated_li_s2_84` |
| Obesity | `obesity` | Pomegranate · `pomegranate_obesity` |
| Other disorders of adrenal gland | `other_disorders_of_adrenal_gland` | Literature · `curated_li_s2_93` |
| Other disorders of amino-acid metabolism | `other_disorders_of_amino_acid_metabolism` | Literature · `curated_li_s2_108` |
| Other disorders of carbohydrate metabolism | `other_disorders_of_carbohydrate_metabolism` | Literature · `curated_li_s2_110` |
| Other disorders of pancreatic internal secretion | `other_disorders_of_pancreatic_internal_secretion` | Literature · `curated_li_s2_85` |
| Other endocrine disorders | `other_endocrine_disorders` | Literature · `curated_li_s2_99` |
| Other metabolic disorders | `other_metabolic_disorders` | Literature · `curated_li_s2_122` |
| Polycystic ovary syndrome | `pcos` | Curated · `curated_pcos`<br>Pomegranate · `pomegranate_pcos` |
| Polyglandular dysfunction | `polyglandular_dysfunction` | Literature · `curated_li_s2_97` |
| Postprocedural endocrine and metabolic disorders, not elsewhere classified | `postprocedural_endocrine_and_metabolic_disorders` | Curated · `curated_postprocedural_endocrine_and_metabolic_disorders` |
| Selected forms of thyroiditis | `thyroid_nos` | Pomegranate · `pomegranate_thyroid_nos` |
| Sequelae of hyperalimentation | `sequelae_of_hyperalimentation` | Literature · `curated_li_s2_105` |
| Sequelae of malnutrition and other nutritional deficiencies | `nutritional_deficiency_sequelae` | Literature · `curated_li_s2_102` |
| Syndrome of inappropriate secretion of antidiuretic hormone | `siadh` | Pomegranate · `pomegranate_siadh` |
| Testicular dysfunction | `testicular_dysfunction` | Literature · `curated_li_s2_95` |
| Thyroid disorders | `thyroid_disorders` | Curated · `curated_thyroid_disorders` |
| Type 1 diabetes mellitus | `type_1_diabetes` | Curated · `curated_t1dm`<br>Pomegranate · `pomegranate_diabetes_t1` |
| Type 2 diabetes mellitus | `type_2_diabetes` | Curated · `curated_t2dm`<br>Pomegranate · `pomegranate_diabetes_t2` |
| Vitamin D deficiency | `vitamin_d_deficiency` | Curated · `curated_vitamin_d_deficiency` |
| Volume depletion | `volume_depletion` | Literature · `curated_pu_sd6_e4_volume` |

[Back to categories](#disease-catalog)

## Eye and adnexa

`pheno_search(category = "eye")`

| Phenotype | Phenotype ID | Definition IDs by source |
|---|---|---|
| Amblyopia ex anopsia | `amblyopia_ex_anopsia` | Curated · `curated_amblyopia_ex_anopsia` |
| Anterior and intermediate uveitis | `ant_uveitis` | Pomegranate · `pomegranate_ant_uveitis` |
| Astigmatism | `astigmatism` | Curated · `curated_astigmatism` |
| Cataract | `cataract` | Curated · `curated_cataract`<br>Pomegranate · `pomegranate_cataract` |
| Corneal degeneration | `corneal_degeneration` | Curated · `curated_corneal_degeneration` |
| Diabetic ophthalmic complications | `diab_eye` | Pomegranate · `pomegranate_diab_eye` |
| Diplopia | `diplopia` | Curated · `curated_diplopia` |
| Disorder of lacrimal system | `disorder_of_lacrimal_system` | Curated · `curated_disorder_of_lacrimal_system` |
| Disorders of orbit | `disorders_of_orbit` | Literature · `curated_li_s2_196` |
| Disorders of the vitreous body and globe | `disorders_of_the_vitreous_body_and_globe` | Curated · `curated_disorders_of_the_vitreous_body_and_globe` |
| Epiphora | `epiphora` | Curated · `curated_epiphora` |
| Glaucoma | `glaucoma` | Curated · `curated_glaucoma`<br>Pomegranate · `pomegranate_glaucoma` |
| Hereditary corneal dystrophies | `hereditary_corneal_dystrophies` | Curated · `curated_hereditary_corneal_dystrophies` |
| Hypermetropia | `hypermetropia` | Curated · `curated_hypermetropia` |
| Keratitis | `keratitis` | Pomegranate · `pomegranate_keratitis` |
| Macular degeneration | `macular_degeneration` | Curated · `curated_amd`<br>Pomegranate · `pomegranate_macula_degen` |
| Myopia | `myopia` | Curated · `curated_myopia` |
| Other disorders of cornea | `other_disorders_of_cornea` | Curated · `curated_other_disorders_of_cornea` |
| Other disorders of iris and ciliary body | `other_disorders_of_iris_and_ciliary_body` | Literature · `curated_pu_sd6_h7_othirisciliary` |
| Other disorders of optic [2nd] nerve and visual pathways | `other_disorders_of_optic_2nd_nerve_and_visual_pathways` | Literature · `curated_pu_sd6_h7_optneuroth` |
| Other inflammation of eyelid | `other_inflammation_of_eyelid` | Literature · `curated_li_s2_192` |
| Other strabismus | `other_strabismus` | Literature · `curated_pu_sd6_h7_straboth` |
| Posterior uveitis | `post_uveitis` | Pomegranate · `pomegranate_post_uveitis` |
| Ptosis of eyelid | `ptosis` | Pomegranate · `pomegranate_ptosis` |
| Retinal detachments and breaks | `retinal_detach` | Pomegranate · `pomegranate_retinal_detach` |
| Retinal vascular occlusions | `retinal_vasc_occl` | Pomegranate · `pomegranate_retinal_vasc_occl` |
| Scleritis and episcleritis | `scleritis` | Pomegranate · `pomegranate_scleritis` |
| Stenosis and insufficiency of lacrimal passages | `stenosis_and_insufficiency_of_lacrimal_passages` | Curated · `curated_stenosis_and_insufficiency_of_lacrimal_passages` |
| Visual field defects | `visual_field_defects` | Curated · `curated_visual_field_defects` |
| Visual impairment and blindness | `blind` | Pomegranate · `pomegranate_blind` |

[Back to categories](#disease-catalog)

## Genitourinary

`pheno_search(category = "genitourinary")`

| Phenotype | Phenotype ID | Definition IDs by source |
|---|---|---|
| Benign mammary dysplasia | `benign_mammary_dysplasia` | Literature · `curated_li_s2_450` |
| Benign prostate disorders | `prostate_disorders` | Curated · `curated_prostate_disorders` |
| Dysmenorrhoea | `dysmenorrhoea` | Pomegranate · `pomegranate_dysmenorrhoea` |
| Endometrial hyperplasia and hypertrophy | `endometrial_hyper` | Pomegranate · `pomegranate_endometrial_hyper` |
| Endometriosis | `endometriosis` | Pomegranate · `pomegranate_endometriosis` |
| Erectile dysfunction | `erectile_dysfunction` | Curated · `curated_erectile_dysfunction`<br>Pomegranate · `pomegranate_ed` |
| Erosion and ectropion of cervix uteri | `erosion_and_ectropion_of_cervix_uteri` | Literature · `curated_pu_sd7_n14_erosectroput` |
| Female genital prolapse | `female_genital_prolapse` | Pomegranate · `pomegranate_female_genital_prolapse` |
| Female infertility | `female_infertility` | Pomegranate · `pomegranate_female_infertility` |
| Fistulae involving female genital tract | `fistulae_involving_female_genital_tract` | Literature · `curated_li_s2_458` |
| Hydrocoele, including infected hydrocoele | `hydrocele` | Pomegranate · `pomegranate_hydrocele` |
| Hyperplasia of prostate | `bph` | Pomegranate · `pomegranate_bph` |
| Hypertrophy of breast | `hypertrophy_of_breast` | Literature · `curated_li_s2_452` |
| Inflammatory disorders of breast | `inflammatory_disorders_of_breast` | Literature · `curated_li_s2_451` |
| Inflammatory disorders of male genital organs, not elsewhere classified | `inflammatory_disorders_of_male_genital_organs_not_elsewhere_classified` | Literature · `curated_li_s2_447` |
| Male infertility | `male_infertility` | Pomegranate · `pomegranate_male_infertility` |
| Menorrhagia and polymenorrhoea | `menorrhagia` | Pomegranate · `pomegranate_menorrhagia` |
| Neuromuscular dysfunction of bladder | `neuro_bladder` | Pomegranate · `pomegranate_neuro_bladder` |
| Non-acute cystitis | `chr_cystitis` | Pomegranate · `pomegranate_chr_cystitis` |
| Other disorders of bladder | `other_disorders_of_bladder` | Literature · `curated_li_s2_431` |
| Other disorders of breast | `other_disorders_of_breast` | Curated · `curated_other_disorders_of_breast` |
| Other disorders of male genital organs | `other_disorders_of_male_genital_organs` | Literature · `curated_li_s2_448` |
| Other disorders of urethra | `other_disorders_of_urethra` | Literature · `curated_li_s2_435` |
| Other noninflammatory disorders of cervix uteri | `other_noninflammatory_disorders_of_cervix_uteri` | Literature · `curated_pu_sd6_n14_othnoninfcervix` |
| Other noninflammatory disorders of vagina | `other_noninflammatory_disorders_of_vagina` | Literature · `curated_li_s2_465` |
| Other noninflammatory disorders of vulva and perineum | `other_noninflammatory_vulvar_and_perineal_disorders` | Literature · `curated_li_s2_466` |
| Postcoital and contact bleeding | `pcb` | Pomegranate · `pomegranate_pcb` |
| Postmenopausal bleeding | `pmb` | Pomegranate · `pomegranate_pmb` |
| Postprocedural disorders of genito-urinary system, not elsewhere classified | `postprocedural_genitourinary_disorders` | Literature · `curated_li_s2_474` |
| Recurrent pregnancy loss | `recurrent_pregnancy_loss` | Literature · `curated_li_s2_471` |
| Redundant prepuce, phimosis and paraphimosis | `redundant_prepuce_phimosis_and_paraphimosis` | Curated · `curated_redundant_prepuce_phimosis_and_paraphimosis` |
| Torsion of testis | `torsion_of_testis` | Literature · `curated_li_s2_442` |
| Undescended testicle | `undescended_testis` | Pomegranate · `pomegranate_undescended_testis` |
| Unspecified lump in breast | `unspecified_lump_in_breast` | Literature · `curated_pu_sd7_n14_lumpnasbreast` |
| Urethral stricture | `urethral_stricture` | Literature · `curated_pu_sd6_n14_urethralstrict` |
| Urinary incontinence | `urine_incont` | Pomegranate · `pomegranate_urine_incont` |
| Urolithiasis | `urolithiasis` | Pomegranate · `pomegranate_urolithiasis` |

[Back to categories](#disease-catalog)

## Haematological and immunological

`pheno_search(category = "haematology_immunology")`

| Phenotype | Phenotype ID | Definition IDs by source |
|---|---|---|
| Agranulocytosis | `agranulocytosis` | Pomegranate · `pomegranate_agranulocytosis` |
| Aplastic anaemias | `aplastic` | Pomegranate · `pomegranate_aplastic` |
| Disseminated intravascular coagulation [defibrination syndrome] | `disseminated_intravascular_coagulation_defibrination_syndrome` | Literature · `curated_li_s2_67` |
| Folate deficiency anaemia | `folatedef` | Pomegranate · `pomegranate_folatedef` |
| Functional disorders of polymorphonuclear neutrophils | `functional_disorders_of_polymorphonuclear_neutrophils` | Literature · `curated_li_s2_72` |
| Hyposplenism | `hyposplenism` | Pomegranate · `pomegranate_hyposplenism` |
| Immunodeficiencies | `immunodef` | Pomegranate · `pomegranate_immunodef` |
| Iron deficiency anaemia | `ida` | Pomegranate · `pomegranate_ida` |
| Methaemoglobinaemia | `methaemoglobinaemia` | Literature · `curated_li_s2_75` |
| Other anaemias | `oth_anaemia` | Pomegranate · `pomegranate_oth_anaemia` |
| Other disorders of white blood cells | `other_disorders_of_white_blood_cells` | Literature · `curated_li_s2_73` |
| Other haemolytic anaemias | `oth_haem_anaemia` | Pomegranate · `pomegranate_oth_haem_anaemia` |
| Pernicious anaemia | `pernicious_anaemia` | Curated · `curated_pernicious_anaemia` |
| Primary or idiopathic thrombocytopaenia | `pri_thrombocytopaenia` | Pomegranate · `pomegranate_pri_thrombocytopaenia` |
| Sarcoidosis | `sarcoid` | Pomegranate · `pomegranate_sarcoid` |
| Secondary or other thrombocytopaenia | `sec_oth_thrombocytopaenia` | Pomegranate · `pomegranate_sec_oth_thrombocytopaenia` |
| Secondary polycythaemia | `secondary_polycythaemia` | Pomegranate · `pomegranate_2ry_polycythaemia` |
| Sickle-cell anaemia | `sickle_cell` | Pomegranate · `pomegranate_sickle_cell` |
| Sickle-cell trait | `sickle_trait` | Pomegranate · `pomegranate_sickle_trait` |
| Splenomegaly | `splenomegaly` | Pomegranate · `pomegranate_splenomegaly` |
| Thalassaemia | `thala` | Pomegranate · `pomegranate_thala` |
| Thalassaemia trait | `thal_trait` | Pomegranate · `pomegranate_thal_trait` |
| Thrombophilia | `thrombophilia` | Pomegranate · `pomegranate_thrombophilia` |
| Vitamin B12 deficiency anaemia | `b12_def` | Pomegranate · `pomegranate_b12_def` |

[Back to categories](#disease-catalog)

## Infections

`pheno_search(category = "infections")`

| Phenotype | Phenotype ID | Definition IDs by source |
|---|---|---|
| Bacterial diseases excluding tuberculosis | `bacterial` | Pomegranate · `pomegranate_bacterial` |
| Chronic viral hepatitis | `chr_hep` | Pomegranate · `pomegranate_chr_hep` |
| Ear and upper respiratory tract infections | `ear_urti` | Pomegranate · `pomegranate_ear_urti` |
| Encephalitis | `enceph` | Pomegranate · `pomegranate_enceph` |
| Eye infections | `eye` | Pomegranate · `pomegranate_eye` |
| Female pelvic inflammatory disease | `pid` | Pomegranate · `pomegranate_pid` |
| HIV infection | `hiv` | Pomegranate · `pomegranate_hiv` |
| Infection of anal and rectal regions | `anorectal` | Pomegranate · `pomegranate_anorectal` |
| Infection of bones and joints | `bone` | Pomegranate · `pomegranate_bone` |
| Infection of liver | `liver` | Pomegranate · `pomegranate_liver` |
| Infection of male genital system | `male_gu` | Pomegranate · `pomegranate_male_gu` |
| Infection of other or unspecified genitourinary system | `oth_gu` | Pomegranate · `pomegranate_oth_gu` |
| Infection of skin and subcutaneous tissues | `skin` | Pomegranate · `pomegranate_skin` |
| Infections of other or unspecified organs | `oth_organs` | Pomegranate · `pomegranate_oth_organs` |
| Infections of the digestive system | `digestive` | Pomegranate · `pomegranate_digestive` |
| Infections of the heart | `heart` | Pomegranate · `pomegranate_heart` |
| Lower respiratory tract infections | `lrti` | Pomegranate · `pomegranate_lrti` |
| Meningitis | `meningitis` | Pomegranate · `pomegranate_meningitis` |
| Mycoses | `mycoses` | Pomegranate · `pomegranate_mycoses` |
| Other nervous system infections | `oth_nerv_sys` | Pomegranate · `pomegranate_oth_nerv_sys` |
| Other or unspecified infectious organisms | `oth_organisms` | Pomegranate · `pomegranate_oth_organisms` |
| Parasitic infections | `parasitic` | Pomegranate · `pomegranate_parasitic` |
| Rheumatic fever | `rh_fever` | Pomegranate · `pomegranate_rh_fever` |
| Septicaemia | `sepsis` | Pomegranate · `pomegranate_sepsis` |
| Tuberculosis | `tb` | Pomegranate · `pomegranate_tb` |
| Urinary tract infections | `uti` | Pomegranate · `pomegranate_uti` |
| Viral diseases excluding chronic hepatitis and HIV | `viral` | Pomegranate · `pomegranate_viral` |

[Back to categories](#disease-catalog)

## Mental and behavioural

`pheno_search(category = "mental_behavioural")`

| Phenotype | Phenotype ID | Definition IDs by source |
|---|---|---|
| Abuse of non-dependence-producing substances | `non_dependence_producing_substance_abuse` | Literature · `curated_li_s2_156` |
| Alcohol problems | `alc_problems` | Pomegranate · `pomegranate_alc_problems` |
| Alcohol use disorder | `alcohol_use_disorder` | Curated · `curated_alcohol_use_disorder` |
| Anorexia and bulimia nervosa | `eating_dz` | Pomegranate · `pomegranate_eating_dz` |
| Anxiety disorders | `anxiety` | Curated · `curated_anxiety`<br>Pomegranate · `pomegranate_anxiety` |
| Autism and Asperger's syndrome | `autism` | Pomegranate · `pomegranate_autism` |
| Bipolar affective disorder and mania | `bad` | Pomegranate · `pomegranate_bad` |
| Delirium, not induced by alcohol and other psychoactive substances | `delirium` | Pomegranate · `pomegranate_delirium` |
| Depressive disorders | `depression` | Curated · `curated_depression`<br>Pomegranate · `pomegranate_depression` |
| Dissociative [conversion] disorders | `dissociative_conversion_disorders` | Literature · `curated_li_s2_148` |
| Hyperkinetic disorders | `adhd` | Pomegranate · `pomegranate_adhd` |
| Intellectual disability | `intell_dz` | Pomegranate · `pomegranate_intell_dz` |
| Mental disorder, not otherwise specified | `mental_disorder_not_otherwise_specified` | Literature · `curated_li_s2_162` |
| Nonorganic sleep disorders | `nonorganic_sleep_disorders` | Literature · `curated_li_s2_152` |
| Obsessive-compulsive disorder | `ocd` | Pomegranate · `pomegranate_ocd` |
| Other mood disorders (F34, F38, F39) | `other_mood_disorders_f34_f38_f39` | Literature · `curated_li_s2_144` |
| Other organic mental disorders (F04, F07, F09) | `other_organic_mental_disorders_f04_f07_f09` | Literature · `curated_li_s2_128` |
| Other psychoactive substance use disorder | `substance_use_disorder` | Curated · `curated_substance_use_disorder`<br>Pomegranate · `pomegranate_substance_misuse` |
| Personality disorders | `pd` | Pomegranate · `pomegranate_pd` |
| Psychological and behavioural factors associated with disorders or diseases classified elsewhere | `psychological_factors_in_other_diseases` | Literature · `curated_li_s2_155` |
| Reaction to severe stress, and adjustment disorders | `severe_stress_and_adjustment_disorders` | Literature · `curated_li_s2_147` |
| Schizophrenia or bipolar disorder | `schizophrenia_bipolar` | Curated · `curated_schizophrenia_bipolar` |
| Schizophrenia, schizotypal and delusional disorders | `schizo` | Pomegranate · `pomegranate_schizo` |
| Severe mental illness | `severe_mental_illness` | Curated · `curated_severe_mental_illness` |
| Somatoform disorders | `somatoform_disorders` | Literature · `curated_li_s2_149` |
| Tobacco-related disorders | `tobacco_related_disorders` | Curated · `curated_tobacco_related_disorders` |
| Unspecified behavioural syndromes associated with physiological disturbances and physical factors | `behavioural_syndrome_f59` | Literature · `curated_li_s2_157` |

[Back to categories](#disease-catalog)

## Musculoskeletal

`pheno_search(category = "musculoskeletal")`

| Phenotype | Phenotype ID | Definition IDs by source |
|---|---|---|
| Adult osteomalacia | `adult_osteomalacia` | Literature · `curated_li_s2_406` |
| Ankylosing spondylitis | `ank_spond` | Pomegranate · `pomegranate_ank_spond` |
| Biomechanical lesions, not elsewhere classified | `biomechanical_lesions` | Curated · `curated_biomechanical_lesions` |
| Collapsed vertebra | `collapsed_vert` | Pomegranate · `pomegranate_collapsed_vert` |
| Disorders of continuity of bone | `bone_continuity_disorders` | Literature · `curated_li_s2_407` |
| Enteropathic arthropathy | `entero_arthro` | Pomegranate · `pomegranate_entero_arthro` |
| Enthesopathies and synovial disorders | `enthesopathy` | Pomegranate · `pomegranate_enthesopathy` |
| Fibromatoses | `fibromatosis` | Pomegranate · `pomegranate_fibromatosis` |
| Fracture of hip | `fracture_hip` | Pomegranate · `pomegranate_fracture_hip` |
| Fracture of wrist | `fracture_wrist` | Pomegranate · `pomegranate_fracture_wrist` |
| Ganglion | `ganglion` | Curated · `curated_ganglion` |
| Giant cell arteritis | `gca` | Pomegranate · `pomegranate_gca` |
| Gout | `gout` | Pomegranate · `pomegranate_gout` |
| Hallux rigidus | `hallux_rigidus` | Curated · `curated_hallux_rigidus` |
| Hallux valgus (acquired) | `hallux_valgus_acquired` | Curated · `curated_hallux_valgus_acquired` |
| Internal derangement of knee | `internal_derangement_of_knee` | Literature · `curated_pu_sd6_m13_kneederangements` |
| Intervertebral disc disorders | `intervert_disc` | Pomegranate · `pomegranate_intervert_disc` |
| Juvenile arthritis | `juv_arth` | Pomegranate · `pomegranate_juv_arth` |
| Juvenile osteochondrosis of hip and pelvis | `juvenile_hip_and_pelvic_osteochondrosis` | Literature · `curated_li_s2_414` |
| Low back pain | `low_back_pain` | Curated · `curated_low_back_pain` |
| Lupus erythematosus (local and systemic) | `sle` | Pomegranate · `pomegranate_sle` |
| Osteoarthritis | `osteoarthritis` | Curated · `curated_osteoarthritis`<br>Pomegranate · `pomegranate_oa` |
| Osteonecrosis | `osteonecrosis` | Literature · `curated_li_s2_410` |
| Osteophyte | `osteophyte` | Curated · `curated_osteophyte` |
| Osteoporosis | `osteoporosis` | Pomegranate · `pomegranate_osteoporosis` |
| Other acquired deformities of musculoskeletal system and connective tissue | `acquired_musculoskeletal_deformities` | Curated · `curated_acquired_musculoskeletal_deformities` |
| Other articular cartilage disorders | `other_articular_cartilage_disorders` | Literature · `curated_pu_sd6_m13_cartilage` |
| Other crystal arthropathies | `other_crystal_arthropathies` | Literature · `curated_pu_sd6_m13_crystalarth` |
| Other disorders of bone density and structure | `other_bone_density_and_structure_disorders` | Literature · `curated_li_s2_408` |
| Other dorsopathies, not elsewhere classified | `other_dorsopathies_not_elsewhere_classified` | Literature · `curated_li_s2_394` |
| Other hammer toes (acquired) | `other_hammer_toes_acquired` | Curated · `curated_other_hammer_toes_acquired` |
| Other juvenile osteochondrosis | `other_juvenile_osteochondrosis` | Literature · `curated_li_s2_415` |
| Other osteochondropathies and disorders of cartilage (M93, M94) | `other_osteochondropathies_and_cartilage_disorders` | Literature · `curated_li_s2_416` |
| Paget's disease of bone [osteitis deformans] | `paget_s_disease_of_bone_osteitis_deformans` | Literature · `curated_li_s2_411` |
| Pain in joint | `pain_in_joint` | Curated · `curated_pain_in_joint` |
| Polymyalgia rheumatica | `pmr` | Pomegranate · `pomegranate_pmr` |
| Postinfective and reactive arthropathies | `reactive` | Pomegranate · `pomegranate_reactive` |
| Postprocedural musculoskeletal disorders, not elsewhere classified | `postprocedural_musculoskeletal_disorders` | Curated · `curated_postprocedural_musculoskeletal_disorders` |
| Psoriatic arthropathy | `psa` | Pomegranate · `pomegranate_psa` |
| Radiculopathy | `radiculopathy` | Curated · `curated_radiculopathy` |
| Rheumatoid arthritis | `rheumatoid_arthritis` | Curated · `curated_rheumatoid_arthritis`<br>Pomegranate · `pomegranate_rha` |
| Scoliosis | `scoliosis` | Pomegranate · `pomegranate_scoliosis` |
| Selected-site fractures | `fracture` | Curated · `curated_fracture` |
| Sjögren's disease | `sjogren` | Pomegranate · `pomegranate_sjogren` |
| Spinal stenosis | `spinal_stenosis` | Pomegranate · `pomegranate_spinal_stenosis` |
| Spondylolisthesis | `spondylolisthesis` | Pomegranate · `pomegranate_spondylolisthesis` |
| Spondylosis | `spondylosis` | Pomegranate · `pomegranate_spondylosis` |
| Systemic lupus erythematosus | `systemic_lupus_erythematosus` | Curated · `curated_systemic_lupus_erythematosus` |
| Systemic sclerosis | `sys_sclerosis` | Pomegranate · `pomegranate_sys_sclerosis` |
| Unspecified arthritis | `unspecified_arthritis` | Curated · `curated_unspecified_arthritis` |
| Wrist or foot drop (acquired) | `acquired_wrist_or_foot_drop` | Literature · `curated_pu_sd6_m13_wristfootdrop` |

[Back to categories](#disease-catalog)

## Neurological

`pheno_search(category = "neurological")`

| Phenotype | Phenotype ID | Definition IDs by source |
|---|---|---|
| All-cause dementia | `dementia` | Curated · `curated_dementia`<br>Pomegranate · `pomegranate_dementia` |
| All-cause parkinsonism | `parkinsonism` | Curated · `curated_parkinsonism` |
| Alzheimer's disease | `alzheimers_disease` | Curated · `curated_alzheimers_disease`<br>Pomegranate · `pomegranate_alzheimer` |
| Bell's palsy | `bells` | Pomegranate · `pomegranate_bells` |
| Carpal tunnel syndrome | `carpal_tunnel` | Pomegranate · `pomegranate_carpal_tunnel` |
| Cerebral palsy | `cerebral_palsy` | Pomegranate · `pomegranate_cerebral_palsy` |
| Dementia excluding Alzheimer's disease | `dementia_ex_alz` | Pomegranate · `pomegranate_dementia_ex_alz` |
| Diabetic neurological complications | `dm_neuro` | Pomegranate · `pomegranate_dm_neuro` |
| Disorders of autonomic nervous system | `autonomic_neuro` | Pomegranate · `pomegranate_autonomic_neuro` |
| Dystonia | `dystonia` | Curated · `curated_dystonia` |
| Epilepsy | `epilepsy` | Curated · `curated_epilepsy`<br>Pomegranate · `pomegranate_epilepsy` |
| Essential tremor | `essential_tremor` | Pomegranate · `pomegranate_essential_tremor` |
| Frontotemporal dementia | `frontotemporal_dementia` | Curated · `curated_frontotemporal_dementia` |
| Hemiplegia | `hemiplegia` | Curated · `curated_hemiplegia` |
| Hydrocephalus | `hydrocephalus` | Literature · `curated_pu_sd6_g6_hydroceph` |
| Intracranial hypertension | `intracranial_htn` | Pomegranate · `pomegranate_intracranial_htn` |
| Migraine | `migraine` | Curated · `curated_migraine`<br>Pomegranate · `pomegranate_migraine` |
| Motor neurone disease | `motor_neurone_disease` | Curated · `curated_motor_neurone_disease`<br>Pomegranate · `pomegranate_mnd` |
| Multiple sclerosis | `multiple_sclerosis` | Curated · `curated_multiple_sclerosis`<br>Pomegranate · `pomegranate_ms` |
| Multiple system atrophy | `multiple_system_atrophy` | Curated · `curated_multiple_system_atrophy` |
| Myasthenia gravis | `myasthenia` | Pomegranate · `pomegranate_myasthenia` |
| Other diseases of spinal cord | `other_diseases_of_spinal_cord` | Literature · `curated_li_s2_186` |
| Other disorders of central nervous system | `other_disorders_of_central_nervous_system` | Literature · `curated_li_s2_187` |
| Other disorders of nervous system, not elsewhere classified | `other_disorders_of_nervous_system_not_elsewhere_classified` | Literature · `curated_li_s2_189` |
| Other headache syndromes | `other_headache_syndromes` | Literature · `curated_pu_sd6_g6_headache` |
| Parkinson's disease | `parkinsons` | Curated · `curated_parkinsons`<br>Pomegranate · `pomegranate_parkinsons` |
| Peripheral neuropathies excluding cranial nerve disorders and carpal tunnel syndrome | `periph_neuro` | Pomegranate · `pomegranate_periph_neuro` |
| Postprocedural disorders of nervous system, not elsewhere classified | `postprocedural_nervous_system_disorders` | Literature · `curated_li_s2_188` |
| Postviral fatigue syndrome, neurasthenia and fibromyalgia | `chronic_fatigue` | Pomegranate · `pomegranate_chronic_fatigue` |
| Progressive supranuclear palsy | `progressive_supranuclear_palsy` | Curated · `curated_progressive_supranuclear_palsy` |
| Sequelae of inflammatory diseases of central nervous system | `cns_inflammation_sequelae` | Literature · `curated_li_s2_165` |
| Toxic encephalopathy | `toxic_encephalopathy` | Literature · `curated_li_s2_183` |
| Trigeminal neuralgia | `trigem_neur` | Pomegranate · `pomegranate_trigem_neur` |
| Vascular dementia | `vascular_dementia` | Curated · `curated_vascular_dementia` |

[Back to categories](#disease-catalog)

## Perinatal and congenital

`pheno_search(category = "perinatal_congenital")`

| Phenotype | Phenotype ID | Definition IDs by source |
|---|---|---|
| Bacterial sepsis of newborn | `sepsis_newborn` | Pomegranate · `pomegranate_sepsis_newborn` |
| Congenital malformations of cardiac septa | `congenital_septal` | Pomegranate · `pomegranate_congenital_septal` |
| Down's syndrome | `downs` | Pomegranate · `pomegranate_downs` |
| High birth weight | `hbw` | Pomegranate · `pomegranate_hbw` |
| Intrauterine hypoxia | `intrauterine_hypoxia` | Pomegranate · `pomegranate_intrauterine_hypoxia` |
| Neonatal jaundice excluding haemolytic disease of the newborn | `neo_jaundice` | Pomegranate · `pomegranate_neo_jaundice` |
| Patent ductus arteriosus | `pda` | Pomegranate · `pomegranate_pda` |
| Post-term infant | `post_term` | Pomegranate · `pomegranate_post_term` |
| Prematurity | `prematurity` | Pomegranate · `pomegranate_prematurity` |
| Respiratory distress of newborn | `rdn` | Pomegranate · `pomegranate_rdn` |
| Slow foetal growth or low birth weight | `lbw` | Pomegranate · `pomegranate_lbw` |
| Spina bifida | `spina_bifida` | Pomegranate · `pomegranate_spina_bifida` |

[Back to categories](#disease-catalog)

## Pregnancy, childbirth and the puerperium

`pheno_search(category = "pregnancy")`

| Phenotype | Phenotype ID | Definition IDs by source |
|---|---|---|
| False labour | `false_labour` | Literature · `curated_pu_sd7_o15_false_lab` |
| Haemorrhage in early pregnancy | `haemorrhage_in_early_pregnancy` | Literature · `curated_pu_sd7_o15_haemorrh_early_preg` |
| Labour and delivery complicated by foetal stress [distress] | `labour_and_delivery_with_fetal_distress` | Literature · `curated_pu_sd7_o15_labour_fetal_stress` |
| Long labour | `long_labour` | Literature · `curated_pu_sd7_o15_labour_long` |
| Maternal care for known or suspected abnormality of pelvic organs | `maternal_care_pelvic_organ_abnormality` | Literature · `curated_pu_sd7_o15_matern_care_pelvic_abnorm` |
| Maternal care for known or suspected malpresentation of foetus | `maternal_care_fetal_malpresentation` | Literature · `curated_pu_sd7_o15_mat_care_malpresent` |
| Maternal care for other conditions predominantly related to pregnancy | `maternal_care_other_pregnancy_conditions` | Literature · `curated_pu_sd7_o15_preg_matern_care` |
| Maternal care for other known or suspected foetal problems | `maternal_care_other_fetal_problems` | Literature · `curated_pu_sd7_o15_matern_care_other` |
| Medical abortion | `medical_abortion` | Literature · `curated_pu_sd7_o15_abort_medical` |
| Other abnormal products of conception | `other_abnormal_products_of_conception` | Literature · `curated_pu_sd7_o15_concept_abnorm` |
| Other complications of labour and delivery, not elsewhere classified | `other_labour_and_delivery_complications` | Literature · `curated_pu_sd7_o15_labour_other` |
| Other maternal diseases classifiable elsewhere but complicating pregnancy, childbirth and the puerperium | `other_maternal_diseases_complicating_pregnancy` | Literature · `curated_pu_sd7_o15_other_matern_dis_elsewhere` |
| Perineal laceration during delivery | `perineal_laceration_during_delivery` | Literature · `curated_pu_sd7_o15_deliv_perin_lacer` |
| Postpartum haemorrhage | `postpartum_haemorrhage` | Literature · `curated_pu_sd7_o15_postpart_heamorrh_allw` |
| Premature rupture of membranes | `premature_rupture_of_membranes` | Literature · `curated_pu_sd7_o15_membr_premat_rupt` |
| Prolonged pregnancy | `prolonged_pregnancy` | Literature · `curated_pu_sd7_o15_preg_prolonged` |
| Single spontaneous delivery | `single_spontaneous_delivery` | Literature · `curated_pu_sd7_o15_deliv_spont` |
| Spontaneous abortion | `spontaneous_abortion` | Literature · `curated_pu_sd7_o15_abort_spontan` |

[Back to categories](#disease-catalog)

## Renal

`pheno_search(category = "renal")`

| Phenotype | Phenotype ID | Definition IDs by source |
|---|---|---|
| Acute kidney injury | `aki` | Pomegranate · `pomegranate_aki` |
| Chronic kidney disease | `ckd` | Curated · `curated_ckd`<br>Pomegranate · `pomegranate_ckd` |
| End-stage renal disease | `esrd` | Curated · `curated_esrd`<br>Pomegranate · `pomegranate_esrd` |
| Glomerulonephritis | `gn` | Pomegranate · `pomegranate_gn` |
| Obstructive and reflux uropathy | `obstr_reflux` | Pomegranate · `pomegranate_obstr_reflux` |
| Tubulo-interstitial nephritis | `tin` | Pomegranate · `pomegranate_tin` |

[Back to categories](#disease-catalog)

## Respiratory

`pheno_search(category = "respiratory")`

| Phenotype | Phenotype ID | Definition IDs by source |
|---|---|---|
| Adult respiratory distress syndrome | `adult_respiratory_distress_syndrome` | Literature · `curated_li_s2_269` |
| Allergic and chronic rhinitis | `allergic_rhinitis` | Pomegranate · `pomegranate_allergic_rhinitis` |
| Asbestosis | `asbestosis` | Pomegranate · `pomegranate_asbestosis` |
| Aspiration pneumonitis | `aspiration_pneumo` | Pomegranate · `pomegranate_aspiration_pneumo` |
| Asthma | `asthma` | Curated · `curated_asthma`<br>Pomegranate · `pomegranate_asthma` |
| Bronchiectasis | `bronchiectasis` | Curated · `curated_bronchiectasis`<br>Pomegranate · `pomegranate_bronchiectasis` |
| Chronic obstructive pulmonary disease | `copd` | Curated · `curated_copd`<br>Pomegranate · `pomegranate_copd`<br>Pomegranate · `pomegranate_copd_excl_bronchitis_nos` |
| Chronic sinusitis | `sinusitis` | Pomegranate · `pomegranate_sinusitis` |
| Diseases of vocal cords and larynx, not elsewhere classified | `other_vocal_cord_and_larynx_disorders` | Literature · `curated_li_s2_260` |
| Hypertrophy of nasal turbinates | `hyper_nasal_turbs` | Pomegranate · `pomegranate_hyper_nasal_turbs` |
| Nasal polyp | `nasal_polyp` | Pomegranate · `pomegranate_nasal_polyp` |
| Other interstitial pulmonary diseases with fibrosis | `pulm_fibrosis` | Pomegranate · `pomegranate_pulm_fibrosis` |
| Other pleural conditions | `other_pleural_conditions` | Literature · `curated_pu_sd6_j10_pleuroth` |
| Pleural effusion | `pleural_effusion` | Pomegranate · `pomegranate_pleural_effusion` |
| Pleural plaque | `pleural_plaque` | Pomegranate · `pomegranate_pleural_plaque` |
| Pneumothorax | `pneumothorax` | Pomegranate · `pomegranate_pneumothorax` |
| Pulmonary collapse excluding pneumothorax | `pulm_collapse` | Pomegranate · `pomegranate_pulm_collapse` |
| Pulmonary oedema | `pulmonary_oedema` | Literature · `curated_pu_sd6_j10_pulmoedema` |
| Respiratory failure | `resp_failure` | Pomegranate · `pomegranate_resp_failure` |
| Sleep apnoea | `sleep_apnoea` | Pomegranate · `pomegranate_sleep_apnoea` |

[Back to categories](#disease-catalog)

## Skin and subcutaneous tissue

`pheno_search(category = "dermatology")`

| Phenotype | Phenotype ID | Definition IDs by source |
|---|---|---|
| Acanthosis nigricans | `acanthosis_nigricans` | Literature · `curated_li_s2_364` |
| Acne | `acne` | Pomegranate · `pomegranate_acne` |
| Actinic keratosis | `actinic_keratosis` | Pomegranate · `pomegranate_actinic_keratosis` |
| Alopecia areata | `alopecia_areata` | Pomegranate · `pomegranate_alopecia_areata` |
| Autoimmune bullous skin disease (pemphigus or pemphigoid) | `autoimmune_bullous_skin_disease` | Curated · `curated_autoimmune_bullous_skin_disease` |
| Corns and callosities | `corns_and_callosities` | Literature · `curated_li_s2_365` |
| Dermatitis (atopic, contact, other or unspecified) | `dermatitis` | Pomegranate · `pomegranate_dermatitis` |
| Follicular cysts of skin and subcutaneous tissue | `follicular_cysts_of_skin_and_subcutaneous_tissue` | Literature · `curated_pu_sd6_l12_follicularcyst` |
| Granulomatous disorders of skin and subcutaneous tissue | `granulomatous_disorders_of_skin_and_subcutaneous_tissue` | Literature · `curated_li_s2_373` |
| Hair colour and hair shaft abnormalities | `hair_colour_and_hair_shaft_abnormalities` | Literature · `curated_li_s2_354` |
| Hidradenitis suppurativa | `hidradenitis` | Pomegranate · `pomegranate_hidradenitis` |
| Hypertrichosis | `hypertrichosis` | Literature · `curated_li_s2_355` |
| Hypertrophic disorders of skin | `hypertrophic_disorders_of_skin` | Literature · `curated_li_s2_372` |
| Lichen planus | `lichen_planus` | Pomegranate · `pomegranate_lichen_planus` |
| Other disorders of pigmentation | `other_disorders_of_pigmentation` | Literature · `curated_pu_sd6_l12_othpigmentation` |
| Other disorders of skin and subcutaneous tissue, not elsewhere classified | `other_skin_disorders_l98` | Literature · `curated_pu_sd6_l12_otherdisskinandsubcutis` |
| Other epidermal thickening | `other_epidermal_thickening` | Literature · `curated_pu_sd6_l12_epidermalthickoth` |
| Other localised connective tissue disorders | `other_localised_connective_tissue_disorders` | Literature · `curated_li_s2_375` |
| Pemphigus | `pemphigus` | Curated · `curated_pemphigus` |
| Pilonidal cyst or sinus | `pilonidal` | Pomegranate · `pomegranate_pilonidal` |
| Pressure ulcer | `pressure_ulcer` | Curated · `curated_pressure_ulcer` |
| Pruritus | `pruritus` | Curated · `curated_pruritus` |
| Psoriasis | `psoriasis` | Pomegranate · `pomegranate_psoriasis` |
| Psoriasis or eczema | `psoriasis_eczema` | Curated · `curated_psoriasis_eczema` |
| Pyoderma gangrenosum | `pyoderma_gangrenosum` | Literature · `curated_li_s2_369` |
| Rosacea | `rosacea` | Pomegranate · `pomegranate_rosacea` |
| Scar conditions and fibrosis of skin | `scar_conditions_and_fibrosis_of_skin` | Curated · `curated_scar_conditions_and_fibrosis_of_skin` |
| Seborrhoeic dermatitis | `seb_derm` | Pomegranate · `pomegranate_seb_derm` |
| Seborrhoeic keratosis | `seborrhoeic_keratosis` | Curated · `curated_seborrhoeic_keratosis` |
| Sweat gland disorders (L74, L75) | `sweat_gland_disorders_l74_l75` | Literature · `curated_li_s2_360` |
| Transepidermal elimination disorders | `transepidermal_elimination_disorders` | Literature · `curated_li_s2_368` |
| Ulcer of lower limb, not elsewhere classified | `ulcer_of_lower_limb_nec` | Curated · `curated_ulcer_of_lower_limb_nec` |
| Urticaria | `urticaria` | Pomegranate · `pomegranate_urticaria` |
| Vasculitis limited to skin, not elsewhere classified | `vasculitis_limited_to_skin_not_elsewhere_classified` | Literature · `curated_li_s2_376` |
| Vitiligo | `vitiligo` | Pomegranate · `pomegranate_vitiligo` |

[Back to categories](#disease-catalog)

## Symptoms and signs

`pheno_search(category = "symptoms_signs")`

| Phenotype | Phenotype ID | Definition IDs by source |
|---|---|---|
| Chronic pain | `chronic_pain` | Curated · `curated_chronic_pain` |

[Back to categories](#disease-catalog)
