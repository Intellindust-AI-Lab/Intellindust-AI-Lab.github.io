/*
 * H2-DETR benchmark data.
 * Source: H2-DETR paper (H2DETR.pdf)
 *   - detection:    Tab. 2 (COCO val2017)
 *   - segmentation: Tab. 3 (COCO val2017, mask AP)
 *   - visdrone:     Tab. 1 (VisDrone2019-DET val)
 *
 * sup:   "coco"       = COCO-only training
 *        "o365"       = additional Objects365 detection pretraining
 *        "o365+sam2"  = Objects365 pretraining + SAM2 pseudo-instance masks
 * ours:  true for H2-DETR rows
 * dagger: true for baselines reproduced by the authors (VisDrone)
 * null values are reported as "-" in the paper.
 */
window.H2DETR_DATA = {
  detection: [
    { model: "RT-DETRv4-S", scale: "S", sup: "coco", ours: false, epochs: 132, params: 10, gflops: 25, latency: 3.60, ap: 49.7, ap50: 66.8, ap75: 54.1, aps: 30.2, apm: 53.6, apl: 66.9 },
    { model: "LW-DETR-S", scale: "S", sup: "o365", ours: false, epochs: 60, params: 15, gflops: 32, latency: 3.09, ap: 48.0, ap50: 66.9, ap75: 51.7, aps: 26.8, apm: 52.5, apl: 65.5 },
    { model: "D-FINE-S", scale: "S", sup: "o365", ours: false, epochs: null, params: 10, gflops: 25, latency: 3.60, ap: 50.7, ap50: 67.6, ap75: 55.1, aps: 32.7, apm: 54.6, apl: 66.5 },
    { model: "RF-DETR-S", scale: "S", sup: "o365", ours: false, epochs: null, params: 32, gflops: 60, latency: 3.65, ap: 52.9, ap50: 71.9, ap75: 57.0, aps: 32.0, apm: 58.3, apl: 73.0 },
    { model: "YOLO26-S", scale: "S", sup: "o365", ours: false, epochs: 70, params: 10, gflops: 21, latency: 2.59, ap: 47.8, ap50: 64.6, ap75: 52.1, aps: 29.1, apm: 52.5, apl: 64.3 },
    { model: "ECDet-S", scale: "S", sup: "o365", ours: false, epochs: 30, params: 10, gflops: 50, latency: 5.41, ap: 53.6, ap50: 71.0, ap75: 58.0, aps: 35.1, apm: 58.3, apl: 71.8 },
    { model: "H2-DETR-S", scale: "S", sup: "coco", ours: true, epochs: 74, params: 10, gflops: 55, latency: 5.20, ap: 53.1, ap50: 70.6, ap75: 57.6, aps: 35.3, apm: 57.5, apl: 71.3 },
    { model: "H2-DETR-S", scale: "S", sup: "o365", ours: true, epochs: 30, params: 10, gflops: 55, latency: 5.20, ap: 55.1, ap50: 72.6, ap75: 59.9, aps: 37.7, apm: 59.5, apl: 72.0 },

    { model: "RT-DETRv4-M", scale: "M", sup: "coco", ours: false, epochs: 102, params: 19, gflops: 57, latency: 5.66, ap: 53.5, ap50: 71.1, ap75: 58.1, aps: 34.9, apm: 57.7, apl: 72.1 },
    { model: "LW-DETR-M", scale: "M", sup: "o365", ours: false, epochs: 60, params: 28, gflops: 84, latency: 5.27, ap: 52.6, ap50: 72.0, ap75: 56.7, aps: 32.6, apm: 57.7, apl: 70.7 },
    { model: "D-FINE-M", scale: "M", sup: "o365", ours: false, epochs: null, params: 19, gflops: 57, latency: 5.66, ap: 55.1, ap50: 72.6, ap75: 59.7, aps: 37.9, apm: 59.4, apl: 71.7 },
    { model: "RF-DETR-M", scale: "M", sup: "o365", ours: false, epochs: null, params: 34, gflops: 79, latency: 4.62, ap: 54.7, ap50: 73.5, ap75: 59.2, aps: 36.1, apm: 59.7, apl: 73.8 },
    { model: "YOLO26-M", scale: "M", sup: "o365", ours: false, epochs: 80, params: 20, gflops: 68, latency: 4.54, ap: 52.5, ap50: 69.8, ap75: 57.2, aps: 36.2, apm: 56.9, apl: 68.5 },
    { model: "ECDet-M", scale: "M", sup: "o365", ours: false, epochs: 30, params: 19, gflops: 85, latency: 7.98, ap: 56.7, ap50: 74.3, ap75: 61.8, aps: 38.9, apm: 61.5, apl: 74.0 },
    { model: "H2-DETR-M", scale: "M", sup: "coco", ours: true, epochs: 62, params: 20, gflops: 99, latency: 7.71, ap: 56.0, ap50: 73.7, ap75: 60.7, aps: 38.6, apm: 60.3, apl: 73.6 },
    { model: "H2-DETR-M", scale: "M", sup: "o365", ours: true, epochs: 30, params: 20, gflops: 99, latency: 7.71, ap: 58.0, ap50: 75.3, ap75: 63.4, aps: 41.6, apm: 62.1, apl: 74.6 },

    { model: "RT-DETRv4-L", scale: "L", sup: "coco", ours: false, epochs: 58, params: 31, gflops: 91, latency: 8.10, ap: 55.4, ap50: 73.0, ap75: 60.3, aps: 37.1, apm: 60.1, apl: 72.9 },
    { model: "LW-DETR-L", scale: "L", sup: "o365", ours: false, epochs: 60, params: 47, gflops: 138, latency: 8.25, ap: 56.1, ap50: 74.6, ap75: 60.9, aps: 37.2, apm: 60.4, apl: 73.0 },
    { model: "D-FINE-L", scale: "L", sup: "o365", ours: false, epochs: null, params: 31, gflops: 91, latency: 8.10, ap: 57.1, ap50: 74.7, ap75: 62.0, aps: 40.0, apm: 61.5, apl: 74.2 },
    { model: "RF-DETR-L", scale: "L", sup: "o365", ours: false, epochs: null, params: 34, gflops: 126, latency: 7.38, ap: 56.5, ap50: 75.1, ap75: 61.3, aps: 39.0, apm: 61.0, apl: 73.9 },
    { model: "YOLO26-L", scale: "L", sup: "o365", ours: false, epochs: 60, params: 25, gflops: 87, latency: 6.20, ap: 54.3, ap50: 71.5, ap75: 59.4, aps: 37.8, apm: 58.6, apl: 70.3 },
    { model: "ECDet-L", scale: "L", sup: "o365", ours: false, epochs: 30, params: 33, gflops: 147, latency: 10.49, ap: 59.0, ap50: 76.9, ap75: 64.3, aps: 42.0, apm: 64.1, apl: 76.1 },
    { model: "H2-DETR-L", scale: "L", sup: "coco", ours: true, epochs: 50, params: 33, gflops: 152, latency: 10.28, ap: 57.9, ap50: 75.7, ap75: 63.0, aps: 41.1, apm: 62.7, apl: 74.8 },
    { model: "H2-DETR-L", scale: "L", sup: "o365", ours: true, epochs: 30, params: 33, gflops: 152, latency: 10.28, ap: 60.0, ap50: 77.4, ap75: 65.7, aps: 44.1, apm: 64.8, apl: 76.4 },

    { model: "RT-DETRv4-X", scale: "X", sup: "coco", ours: false, epochs: 58, params: 62, gflops: 202, latency: 12.90, ap: 57.0, ap50: 74.6, ap75: 62.1, aps: 39.5, apm: 61.9, apl: 74.8 },
    { model: "LW-DETR-X", scale: "X", sup: "o365", ours: false, epochs: 60, params: 118, gflops: 343, latency: 16.06, ap: 58.3, ap50: 76.9, ap75: 63.3, aps: 40.9, apm: 63.3, apl: 74.8 },
    { model: "D-FINE-X", scale: "X", sup: "o365", ours: false, epochs: null, params: 62, gflops: 202, latency: 12.90, ap: 59.3, ap50: 76.8, ap75: 64.6, aps: 42.3, apm: 64.2, apl: 76.4 },
    { model: "RF-DETR-X", scale: "X", sup: "o365", ours: false, epochs: null, params: 126, gflops: 299, latency: 14.79, ap: 58.6, ap50: 77.4, ap75: 63.8, aps: 40.3, apm: 63.9, apl: 76.2 },
    { model: "RF-DETR-2X", scale: "X", sup: "o365", ours: false, epochs: null, params: 127, gflops: 438, latency: 23.37, ap: 60.1, ap50: 78.5, ap75: 65.5, aps: 43.2, apm: 64.9, apl: 76.2 },
    { model: "YOLO26-X", scale: "X", sup: "o365", ours: false, epochs: 40, params: 56, gflops: 194, latency: 11.65, ap: 56.9, ap50: 74.1, ap75: 62.1, aps: 41.3, apm: 61.2, apl: 72.7 },
    { model: "ECDet-X", scale: "X", sup: "o365", ours: false, epochs: 30, params: 49, gflops: 204, latency: 12.70, ap: 59.9, ap50: 77.5, ap75: 65.2, aps: 42.4, apm: 64.8, apl: 77.0 },
    { model: "H2-DETR-X", scale: "X", sup: "coco", ours: true, epochs: 50, params: 52, gflops: 261, latency: 13.91, ap: 59.0, ap50: 76.7, ap75: 64.4, aps: 42.8, apm: 63.9, apl: 75.6 },
    { model: "H2-DETR-X", scale: "X", sup: "o365", ours: true, epochs: 30, params: 52, gflops: 261, latency: 13.91, ap: 61.0, ap50: 78.4, ap75: 66.6, aps: 45.4, apm: 65.6, apl: 77.0 }
  ],

  segmentation: [
    { model: "YOLO26-Seg-S", scale: "S", sup: "o365+sam2", ours: false, params: 10.4, gflops: 34.2, latency: 3.51, ap: 40.0, ap50: 61.5, ap75: 43.0, aps: 21.0, apm: 44.5, apl: 57.3 },
    { model: "RF-DETR-Seg-S", scale: "S", sup: "o365+sam2", ours: false, params: 33.7, gflops: 70.6, latency: 4.81, ap: 43.1, ap50: 66.2, ap75: 45.9, aps: 21.9, apm: 48.5, apl: 64.1 },
    { model: "ECInSeg-S", scale: "S", sup: "o365", ours: false, params: 10.3, gflops: 57.0, latency: 6.96, ap: 43.9, ap50: 66.7, ap75: 46.9, aps: 21.6, apm: 47.1, apl: 66.7 },
    { model: "H2-DETR-S", scale: "S", sup: "coco", ours: true, params: 9.8, gflops: 63.6, latency: 6.93, ap: 44.4, ap50: 66.6, ap75: 47.7, aps: 22.7, apm: 47.4, apl: 66.0 },
    { model: "H2-DETR-S", scale: "S", sup: "o365", ours: true, params: 9.8, gflops: 63.6, latency: 6.93, ap: 45.8, ap50: 68.2, ap75: 49.5, aps: 24.8, apm: 49.3, apl: 66.5 },

    { model: "YOLO26-Seg-M", scale: "M", sup: "o365+sam2", ours: false, params: 23.6, gflops: 121.5, latency: 6.53, ap: 44.1, ap50: 66.8, ap75: 47.7, aps: 25.6, apm: 48.9, apl: 60.2 },
    { model: "RF-DETR-Seg-M", scale: "M", sup: "o365+sam2", ours: false, params: 35.7, gflops: 102.0, latency: 6.35, ap: 45.3, ap50: 68.4, ap75: 48.8, aps: 25.5, apm: 50.4, apl: 65.3 },
    { model: "ECInSeg-M", scale: "M", sup: "o365", ours: false, params: 20.1, gflops: 96.1, latency: 9.85, ap: 46.9, ap50: 70.2, ap75: 50.5, aps: 25.2, apm: 50.7, apl: 69.0 },
    { model: "H2-DETR-M", scale: "M", sup: "coco", ours: true, params: 19.1, gflops: 112.9, latency: 9.79, ap: 46.9, ap50: 69.8, ap75: 50.8, aps: 25.0, apm: 50.2, apl: 68.7 },
    { model: "H2-DETR-M", scale: "M", sup: "o365", ours: true, params: 19.1, gflops: 112.9, latency: 9.79, ap: 48.2, ap50: 71.1, ap75: 52.4, aps: 27.3, apm: 51.4, apl: 69.8 },

    { model: "YOLO26-Seg-L", scale: "L", sup: "o365+sam2", ours: false, params: 28.0, gflops: 139.8, latency: 7.77, ap: 45.5, ap50: 68.7, ap75: 49.2, aps: 27.1, apm: 50.4, apl: 62.8 },
    { model: "RF-DETR-Seg-L", scale: "L", sup: "o365+sam2", ours: false, params: 36.2, gflops: 151.1, latency: 9.42, ap: 47.1, ap50: 70.5, ap75: 50.9, aps: 28.4, apm: 52.1, apl: 65.6 },
    { model: "ECInSeg-L", scale: "L", sup: "o365", ours: false, params: 33.6, gflops: 158.3, latency: 12.56, ap: 48.8, ap50: 72.9, ap75: 53.0, aps: 27.4, apm: 52.8, apl: 71.0 },
    { model: "H2-DETR-L", scale: "L", sup: "coco", ours: true, params: 32.5, gflops: 165.8, latency: 12.41, ap: 48.8, ap50: 72.2, ap75: 53.1, aps: 27.3, apm: 52.6, apl: 70.2 },
    { model: "H2-DETR-L", scale: "L", sup: "o365", ours: true, params: 32.5, gflops: 165.8, latency: 12.41, ap: 50.2, ap50: 73.5, ap75: 54.7, aps: 29.4, apm: 54.1, apl: 71.2 },

    { model: "MaskDINO", scale: "X", sup: "coco", ours: false, params: 52.1, gflops: 286, latency: null, ap: 46.3, ap50: 69.0, ap75: 50.7, aps: 26.1, apm: 49.3, apl: 66.1 },
    { model: "YOLO26-Seg-X", scale: "X", sup: "o365+sam2", ours: false, params: 62.8, gflops: 313.5, latency: 15.13, ap: 47.0, ap50: 70.8, ap75: 51.1, aps: 29.7, apm: 51.8, apl: 63.1 },
    { model: "RF-DETR-Seg-X", scale: "X", sup: "o365+sam2", ours: false, params: 38.1, gflops: 260.0, latency: 15.42, ap: 48.8, ap50: 72.2, ap75: 53.1, aps: 30.6, apm: 53.3, apl: 65.9 },
    { model: "RF-DETR-Seg-2X", scale: "X", sup: "o365+sam2", ours: false, params: 38.6, gflops: 435.3, latency: 25.75, ap: 49.9, ap50: 73.1, ap75: 54.5, aps: 33.9, apm: 54.1, apl: 65.7 },
    { model: "ECInSeg-X", scale: "X", sup: "o365", ours: false, params: 49.9, gflops: 215.6, latency: 14.96, ap: 49.8, ap50: 73.7, ap75: 53.8, aps: 27.6, apm: 53.9, apl: 71.9 },
    { model: "H2-DETR-X", scale: "X", sup: "coco", ours: true, params: 51.1, gflops: 274.2, latency: 15.50, ap: 50.1, ap50: 73.8, ap75: 54.5, aps: 29.3, apm: 54.1, apl: 71.1 },
    { model: "H2-DETR-X", scale: "X", sup: "o365", ours: true, params: 51.1, gflops: 274.2, latency: 15.50, ap: 51.1, ap50: 74.8, ap75: 55.8, aps: 31.3, apm: 55.0, apl: 71.7 }
  ],

  visdrone: [
    { model: "ECDet-S", scale: "S", ours: false, dagger: true, params: 9.8, ap: 27.0, ap50: 46.4 },
    { model: "H2-DETR-S", scale: "S", ours: true, dagger: false, params: 9.9, ap: 30.0, ap50: 50.2 },
    { model: "FBRT-YOLO", scale: "S", ours: false, dagger: false, params: 22.8, ap: 30.1, ap50: 48.4 },
    { model: "ECDet-M", scale: "M", ours: false, dagger: true, params: 19.2, ap: 28.7, ap50: 48.7 },
    { model: "H2-DETR-M", scale: "M", ours: true, dagger: false, params: 19.5, ap: 32.3, ap50: 53.4 }
  ]
};
