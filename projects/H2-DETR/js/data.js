/*
 * H2-DETR benchmark data for the project page.
 *
 * Sources (H2-DETR paper, H2DETR.pdf):
 *   detectionO365  Tab. 2  rows with Objects365 pretraining (COCO val2017)
 *   detectionCoco  Tab. S5 DETR-family rows without Objects365 pretraining (COCO val2017)
 *   segmentation   Tab. 3  instance segmentation, mask AP (COCO val2017); MaskDINO is
 *                  omitted because the paper reports no latency for it
 *   visdrone       Tab. 1  VisDrone2019-DET val, including FBRT-YOLO (22.8M, 30.1 / 48.4)
 *   ablations      Tab. 4, Tab. 5 & Tab. 6 backbone variants, multi-stage distillation,
 *                  and downsampling operator ablations (COCO val2017, M scale)
 *
 * Row fields: model, family, scale, params (M), gflops, latency (ms), ap, aps (AP for
 * small objects). Segmentation rows additionally carry `sup` and report mask AP in `ap`.
 * `dagger` marks baselines reproduced by the authors.
 */
window.H2DETR_DATA = {
  detectionO365: [
    { model: "LW-DETR-S", family: "LW-DETR", scale: "S", params: 15, gflops: 32, latency: 3.09, ap: 48.0, aps: 26.8 },
    { model: "D-FINE-S", family: "D-FINE", scale: "S", params: 10, gflops: 25, latency: 3.60, ap: 50.7, aps: 32.7 },
    { model: "RF-DETR-S", family: "RF-DETR", scale: "S", params: 32, gflops: 60, latency: 3.65, ap: 52.9, aps: 32.0 },
    { model: "YOLO26-S", family: "YOLO26", scale: "S", params: 10, gflops: 21, latency: 2.59, ap: 47.8, aps: 29.1 },
    { model: "ECDet-S", family: "ECDet", scale: "S", params: 10, gflops: 50, latency: 5.41, ap: 53.6, aps: 35.1 },
    { model: "H2-DETR-S", family: "H2-DETR", scale: "S", params: 10, gflops: 55, latency: 5.20, ap: 55.1, aps: 37.7 },

    { model: "LW-DETR-M", family: "LW-DETR", scale: "M", params: 28, gflops: 84, latency: 5.27, ap: 52.6, aps: 32.6 },
    { model: "D-FINE-M", family: "D-FINE", scale: "M", params: 19, gflops: 57, latency: 5.66, ap: 55.1, aps: 37.9 },
    { model: "RF-DETR-M", family: "RF-DETR", scale: "M", params: 34, gflops: 79, latency: 4.62, ap: 54.7, aps: 36.1 },
    { model: "YOLO26-M", family: "YOLO26", scale: "M", params: 20, gflops: 68, latency: 4.54, ap: 52.5, aps: 36.2 },
    { model: "ECDet-M", family: "ECDet", scale: "M", params: 19, gflops: 85, latency: 7.98, ap: 56.7, aps: 38.9 },
    { model: "H2-DETR-M", family: "H2-DETR", scale: "M", params: 20, gflops: 99, latency: 7.71, ap: 58.0, aps: 41.6 },

    { model: "LW-DETR-L", family: "LW-DETR", scale: "L", params: 47, gflops: 138, latency: 8.25, ap: 56.1, aps: 37.2 },
    { model: "D-FINE-L", family: "D-FINE", scale: "L", params: 31, gflops: 91, latency: 8.10, ap: 57.1, aps: 40.0 },
    { model: "RF-DETR-L", family: "RF-DETR", scale: "L", params: 34, gflops: 126, latency: 7.38, ap: 56.5, aps: 39.0 },
    { model: "YOLO26-L", family: "YOLO26", scale: "L", params: 25, gflops: 87, latency: 6.20, ap: 54.3, aps: 37.8 },
    { model: "ECDet-L", family: "ECDet", scale: "L", params: 33, gflops: 147, latency: 10.49, ap: 59.0, aps: 42.0 },
    { model: "H2-DETR-L", family: "H2-DETR", scale: "L", params: 33, gflops: 152, latency: 10.28, ap: 60.0, aps: 44.1 },

    { model: "LW-DETR-X", family: "LW-DETR", scale: "X", params: 118, gflops: 343, latency: 16.06, ap: 58.3, aps: 40.9 },
    { model: "D-FINE-X", family: "D-FINE", scale: "X", params: 62, gflops: 202, latency: 12.90, ap: 59.3, aps: 42.3 },
    { model: "RF-DETR-X", family: "RF-DETR", scale: "X", params: 126, gflops: 299, latency: 14.79, ap: 58.6, aps: 40.3 },
    { model: "RF-DETR-2X", family: "RF-DETR", scale: "X", params: 127, gflops: 438, latency: 23.37, ap: 60.1, aps: 43.2 },
    { model: "YOLO26-X", family: "YOLO26", scale: "X", params: 56, gflops: 194, latency: 11.65, ap: 56.9, aps: 41.3 },
    { model: "ECDet-X", family: "ECDet", scale: "X", params: 49, gflops: 204, latency: 12.70, ap: 59.9, aps: 42.4 },
    { model: "H2-DETR-X", family: "H2-DETR", scale: "X", params: 52, gflops: 261, latency: 13.91, ap: 61.0, aps: 45.4 }
  ],

  detectionCoco: [
    { model: "RT-DETRv2-S", family: "RT-DETR", scale: "S", params: 20, gflops: 60, latency: 4.61, ap: 48.1, aps: 30.2 },
    { model: "D-FINE-S", family: "D-FINE", scale: "S", params: 10, gflops: 25, latency: 3.60, ap: 48.5, aps: 29.1 },
    { model: "DEIM-S", family: "DEIM", scale: "S", params: 10, gflops: 25, latency: 3.60, ap: 49.0, aps: 30.4 },
    { model: "DEIMv2-S", family: "DEIMv2", scale: "S", params: 10, gflops: 50, latency: 5.78, ap: 50.9, aps: 31.3 },
    { model: "RT-DETRv4-S", family: "RT-DETR", scale: "S", params: 10, gflops: 25, latency: 3.60, ap: 49.7, aps: 30.2 },
    { model: "ECDet-S", family: "ECDet", scale: "S", params: 10, gflops: 50, latency: 5.41, ap: 51.7, aps: 32.3 },
    { model: "H2-DETR-S", family: "H2-DETR", scale: "S", params: 10, gflops: 55, latency: 5.20, ap: 53.1, aps: 35.3 },

    { model: "RT-DETRv2-M", family: "RT-DETR", scale: "M", params: 31, gflops: 92, latency: 6.91, ap: 49.9, aps: 32.0 },
    { model: "D-FINE-M", family: "D-FINE", scale: "M", params: 19, gflops: 57, latency: 5.66, ap: 52.3, aps: 33.2 },
    { model: "DEIM-M", family: "DEIM", scale: "M", params: 19, gflops: 57, latency: 5.66, ap: 52.7, aps: 35.3 },
    { model: "DEIMv2-M", family: "DEIMv2", scale: "M", params: 18, gflops: 84, latency: 8.80, ap: 53.0, aps: 34.2 },
    { model: "RT-DETRv4-M", family: "RT-DETR", scale: "M", params: 19, gflops: 57, latency: 5.66, ap: 53.5, aps: 34.9 },
    { model: "ECDet-M", family: "ECDet", scale: "M", params: 19, gflops: 85, latency: 7.98, ap: 54.3, aps: 35.9 },
    { model: "H2-DETR-M", family: "H2-DETR", scale: "M", params: 20, gflops: 99, latency: 7.71, ap: 56.0, aps: 38.6 },

    { model: "RT-DETRv2-L", family: "RT-DETR", scale: "L", params: 42, gflops: 136, latency: 9.29, ap: 53.4, aps: 36.1 },
    { model: "D-FINE-L", family: "D-FINE", scale: "L", params: 31, gflops: 91, latency: 8.10, ap: 54.0, aps: 36.5 },
    { model: "DEIM-L", family: "DEIM", scale: "L", params: 31, gflops: 91, latency: 8.10, ap: 54.7, aps: 36.9 },
    { model: "DEIMv2-L", family: "DEIMv2", scale: "L", params: 32, gflops: 144, latency: 10.47, ap: 56.0, aps: 37.6 },
    { model: "RT-DETRv4-L", family: "RT-DETR", scale: "L", params: 31, gflops: 91, latency: 8.10, ap: 55.4, aps: 37.1 },
    { model: "ECDet-L", family: "ECDet", scale: "L", params: 33, gflops: 147, latency: 10.49, ap: 57.0, aps: 38.7 },
    { model: "H2-DETR-L", family: "H2-DETR", scale: "L", params: 33, gflops: 152, latency: 10.28, ap: 57.9, aps: 41.1 },

    { model: "RT-DETRv2-X", family: "RT-DETR", scale: "X", params: 76, gflops: 259, latency: 13.88, ap: 54.3, aps: 35.8 },
    { model: "D-FINE-X", family: "D-FINE", scale: "X", params: 62, gflops: 202, latency: 12.90, ap: 55.8, aps: 37.3 },
    { model: "DEIM-X", family: "DEIM", scale: "X", params: 62, gflops: 202, latency: 12.90, ap: 56.5, aps: 38.8 },
    { model: "DEIMv2-X", family: "DEIMv2", scale: "X", params: 50, gflops: 200, latency: 13.75, ap: 57.8, aps: 39.1 },
    { model: "RT-DETRv4-X", family: "RT-DETR", scale: "X", params: 62, gflops: 202, latency: 12.90, ap: 57.0, aps: 39.5 },
    { model: "ECDet-X", family: "ECDet", scale: "X", params: 49, gflops: 204, latency: 12.70, ap: 57.9, aps: 38.7 },
    { model: "H2-DETR-X", family: "H2-DETR", scale: "X", params: 52, gflops: 261, latency: 13.91, ap: 59.0, aps: 42.8 }
  ],

  segmentation: [
    { model: "YOLO26-Seg-S", family: "YOLO26", scale: "S", sup: "o365+sam2", params: 10.4, gflops: 34.2, latency: 3.51, ap: 40.0, aps: 21.0 },
    { model: "RF-DETR-Seg-S", family: "RF-DETR", scale: "S", sup: "o365+sam2", params: 33.7, gflops: 70.6, latency: 4.81, ap: 43.1, aps: 21.9 },
    { model: "ECInSeg-S", family: "ECInSeg", scale: "S", sup: "o365", params: 10.3, gflops: 57.0, latency: 6.96, ap: 43.9, aps: 21.6 },
    { model: "H2-DETR-S", family: "H2-DETR", scale: "S", sup: "coco", params: 9.8, gflops: 63.6, latency: 6.93, ap: 44.4, aps: 22.7 },
    { model: "H2-DETR-S", family: "H2-DETR", scale: "S", sup: "o365", params: 9.8, gflops: 63.6, latency: 6.93, ap: 45.8, aps: 24.8 },

    { model: "YOLO26-Seg-M", family: "YOLO26", scale: "M", sup: "o365+sam2", params: 23.6, gflops: 121.5, latency: 6.53, ap: 44.1, aps: 25.6 },
    { model: "RF-DETR-Seg-M", family: "RF-DETR", scale: "M", sup: "o365+sam2", params: 35.7, gflops: 102.0, latency: 6.35, ap: 45.3, aps: 25.5 },
    { model: "ECInSeg-M", family: "ECInSeg", scale: "M", sup: "o365", params: 20.1, gflops: 96.1, latency: 9.85, ap: 46.9, aps: 25.2 },
    { model: "H2-DETR-M", family: "H2-DETR", scale: "M", sup: "coco", params: 19.1, gflops: 112.9, latency: 9.79, ap: 46.9, aps: 25.0 },
    { model: "H2-DETR-M", family: "H2-DETR", scale: "M", sup: "o365", params: 19.1, gflops: 112.9, latency: 9.79, ap: 48.2, aps: 27.3 },

    { model: "YOLO26-Seg-L", family: "YOLO26", scale: "L", sup: "o365+sam2", params: 28.0, gflops: 139.8, latency: 7.77, ap: 45.5, aps: 27.1 },
    { model: "RF-DETR-Seg-L", family: "RF-DETR", scale: "L", sup: "o365+sam2", params: 36.2, gflops: 151.1, latency: 9.42, ap: 47.1, aps: 28.4 },
    { model: "ECInSeg-L", family: "ECInSeg", scale: "L", sup: "o365", params: 33.6, gflops: 158.3, latency: 12.56, ap: 48.8, aps: 27.4 },
    { model: "H2-DETR-L", family: "H2-DETR", scale: "L", sup: "coco", params: 32.5, gflops: 165.8, latency: 12.41, ap: 48.8, aps: 27.3 },
    { model: "H2-DETR-L", family: "H2-DETR", scale: "L", sup: "o365", params: 32.5, gflops: 165.8, latency: 12.41, ap: 50.2, aps: 29.4 },

    { model: "YOLO26-Seg-X", family: "YOLO26", scale: "X", sup: "o365+sam2", params: 62.8, gflops: 313.5, latency: 15.13, ap: 47.0, aps: 29.7 },
    { model: "RF-DETR-Seg-X", family: "RF-DETR", scale: "X", sup: "o365+sam2", params: 38.1, gflops: 260.0, latency: 15.42, ap: 48.8, aps: 30.6 },
    { model: "RF-DETR-Seg-2X", family: "RF-DETR", scale: "X", sup: "o365+sam2", params: 38.6, gflops: 435.3, latency: 25.75, ap: 49.9, aps: 33.9 },
    { model: "ECInSeg-X", family: "ECInSeg", scale: "X", sup: "o365", params: 49.9, gflops: 215.6, latency: 14.96, ap: 49.8, aps: 27.6 },
    { model: "H2-DETR-X", family: "H2-DETR", scale: "X", sup: "coco", params: 51.1, gflops: 274.2, latency: 15.50, ap: 50.1, aps: 29.3 },
    { model: "H2-DETR-X", family: "H2-DETR", scale: "X", sup: "o365", params: 51.1, gflops: 274.2, latency: 15.50, ap: 51.1, aps: 31.3 }
  ],

  visdrone: [
    { model: "ECDet-S", family: "ECDet", scale: "S", ours: false, dagger: true, params: 9.8, ap: 27.0, ap50: 46.4 },
    { model: "H2-DETR-S", family: "H2-DETR", scale: "S", ours: true, dagger: false, params: 9.9, ap: 30.0, ap50: 50.2 },
    { model: "FBRT-YOLO", family: "FBRT-YOLO", scale: "M", ours: false, dagger: false, params: 22.8, ap: 30.1, ap50: 48.4 },
    { model: "ECDet-M", family: "ECDet", scale: "M", ours: false, dagger: true, params: 19.2, ap: 28.7, ap50: 48.7 },
    { model: "H2-DETR-M", family: "H2-DETR", scale: "M", ours: true, dagger: false, params: 19.5, ap: 32.3, ap50: 53.4 }
  ],

  ablations: {
    backbone: [
      { variant: "Single-scale ViT (ECDet-M baseline)", attention: "Global (all @ s16)", hierarchy: "Single-scale (s16)", params: 19.2, latency: 7.98, ap: 54.3, aps: 35.9, deltaAp: 0.0, deltaAps: 0.0, baseline: true },
      { variant: "Swin Transformer", attention: "Shifted Window", hierarchy: "3-stage (s8, s16, s32)", params: 20.1, latency: 7.57, ap: 52.3, aps: 35.3, deltaAp: -2.0, deltaAps: -0.6 },
      { variant: "Variant A (Hierarchical Global ViT)", attention: "Global (s8, s16, s32)", hierarchy: "3-stage (s8, s16, s32)", params: 20.5, latency: 18.70, ap: 56.8, aps: 39.9, deltaAp: 2.5, deltaAps: 4.0 },
      { variant: "Variant B — H2-DETR (Ours)", attention: "Conv @ s8 + Global @ s16/s32", hierarchy: "3-stage (s8, s16, s32)", params: 20.0, latency: 7.79, ap: 55.9, aps: 38.4, deltaAp: 1.6, deltaAps: 2.5, ours: true }
    ],
    distillation: [
      { stages: "No distillation", s1: false, s2: false, s3: false, ap: 51.1, aps: 34.1, apm: 54.6, apl: 66.3, baseline: true },
      { stages: "Deepest stage only (S3)", s1: false, s2: false, s3: true, ap: 55.4, aps: 37.5, apm: 59.6, apl: 72.9 },
      { stages: "Two deeper stages (S2 + S3)", s1: false, s2: true, s3: true, ap: 55.6, aps: 37.5, apm: 59.8, apl: 73.1 },
      { stages: "All three stages (S1 + S2 + S3)", s1: true, s2: true, s3: true, ap: 56.0, aps: 38.6, apm: 60.3, apl: 73.6, ours: true }
    ],
    downsample: [
      { operator: "Bilinear Interpolation", params: 18.3, latency: 7.53, ap: 55.2 },
      { operator: "Stride-2 Convolution (Ours)", params: 19.5, latency: 7.71, ap: 56.0, ours: true }
    ]
  }
};
